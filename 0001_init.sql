-- For a Perfect Date: Phase 1 schema (profiles, 2-person partnerships, events, preferences) + RLS
create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  locale text not null default 'en' check (locale in ('en','vi')),
  timezone text not null default 'Asia/Ho_Chi_Minh',
  created_at timestamptz not null default now()
);

create table partnerships (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique default upper(substr(encode(gen_random_bytes(6),'hex'),1,8)),
  city text not null default 'Hanoi',
  home_lat double precision not null default 21.0278,
  home_lon double precision not null default 105.8342,
  timezone text not null default 'Asia/Ho_Chi_Minh',
  currency text not null default 'VND',
  plan_start date not null default '2026-12-01',
  plan_end date not null default '2027-12-31',   -- extendable later
  created_at timestamptz not null default now()
);

create table partnership_members (
  partnership_id uuid not null references partnerships on delete cascade,
  user_id uuid not null unique references auth.users on delete cascade, -- one partnership per user
  calendar_status text not null default 'unconfirmed' check (calendar_status in ('unconfirmed','confirmed')),
  joined_at timestamptz not null default now(),
  primary key (partnership_id, user_id)
);

create or replace function enforce_two_members() returns trigger language plpgsql as $$
begin
  if (select count(*) from partnership_members where partnership_id = new.partnership_id) >= 2 then
    raise exception 'This partnership already has two members';
  end if;
  return new;
end $$;
create trigger two_members before insert on partnership_members for each row execute function enforce_two_members();

create table events (
  id uuid primary key default gen_random_uuid(),
  partnership_id uuid not null references partnerships on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  title text not null,
  category text not null default 'other' check (category in ('class','exam','assignment','personal','work','family','other')),
  status text not null default 'busy' check (status in ('busy','available','tentative')),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),  -- overnight events allowed
  recurrence jsonb,                      -- {freq:'daily'|'weekdays'|'weekly'|'custom', days:[0-6], until:'YYYY-MM-DD'}
  private_description text,              -- NEVER visible to partner
  share_title boolean not null default false,
  created_at timestamptz not null default now()
);
create index on events (partnership_id, starts_at);

create table preferences (
  user_id uuid primary key references auth.users on delete cascade,
  min_duration_min int not null default 120,
  max_duration_min int not null default 360,
  preferred_times text[] not null default '{evening}',
  preferred_weekdays int[] not null default '{5,6,0}',
  min_notice_hours int not null default 24,
  max_travel_min int not null default 45,
  prep_buffer_min int not null default 30,
  budget_vnd bigint
);

-- helpers (security definer avoids recursive RLS)
create or replace function my_partnership_ids() returns setof uuid
language sql stable security definer set search_path = public as
$$ select partnership_id from partnership_members where user_id = auth.uid() $$;

create or replace function create_partnership(p_city text) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  insert into partnerships(city) values (coalesce(nullif(p_city,''),'Hanoi')) returning id into pid;
  insert into partnership_members(partnership_id, user_id) values (pid, auth.uid());
  return pid;
end $$;

create or replace function join_partnership(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select id into pid from partnerships where invite_code = upper(p_code);
  if pid is null then raise exception 'Invite code not found'; end if;
  insert into partnership_members(partnership_id, user_id) values (pid, auth.uid());
  return pid;
end $$;

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id) values (new.id);
  insert into preferences(user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- views
create view my_partnership with (security_invoker = false) as
  select p.id as partnership_id, p.invite_code,
         (select count(*) from partnership_members m2 where m2.partnership_id = p.id)::int as member_count
  from partnerships p join partnership_members m on m.partnership_id = p.id
  where m.user_id = auth.uid();

-- Partner-safe event view: no private_description; title only if share_title.
create view shared_events with (security_invoker = false) as
  select e.id, e.partnership_id, e.owner_id, e.category, e.status, e.starts_at, e.ends_at, e.recurrence,
         case when e.share_title or e.owner_id = auth.uid() then e.title end as title
  from events e
  where e.partnership_id in (select my_partnership_ids());

-- RLS
alter table profiles enable row level security;
alter table partnerships enable row level security;
alter table partnership_members enable row level security;
alter table events enable row level security;
alter table preferences enable row level security;

create policy profiles_self on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy partner_profiles_read on profiles for select using (
  id in (select user_id from partnership_members where partnership_id in (select my_partnership_ids())));
create policy partnerships_member_read on partnerships for select using (id in (select my_partnership_ids()));
create policy partnerships_member_update on partnerships for update using (id in (select my_partnership_ids()));
create policy members_read on partnership_members for select using (partnership_id in (select my_partnership_ids()));
create policy members_update_self on partnership_members for update using (user_id = auth.uid());
-- Events base table: owner only. Partners read via shared_events.
create policy events_owner_all on events for all using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and partnership_id in (select my_partnership_ids()));
create policy prefs_self on preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy prefs_partner_read on preferences for select using (
  user_id in (select user_id from partnership_members where partnership_id in (select my_partnership_ids())));

grant select on my_partnership, shared_events to authenticated;
revoke all on my_partnership, shared_events from anon;
