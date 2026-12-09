# For a Perfect Date — Phase 1 (Foundation)
```
npm install
cp .env.example .env.local     # leave blank to run in Demo Mode
npm run dev
```
With Supabase: create a project, run `supabase/migrations/0001_init.sql` in the SQL editor, fill the two NEXT_PUBLIC_SUPABASE_* values.

Layout: `src/app` pages + actions · `src/components` · `src/lib/{scheduling,recommendation,integrations,db,i18n}` · `supabase/`.
Privacy: `events.private_description` is owner-only by RLS; partners read `shared_events`, which omits it and hides titles unless `share_title`.
Phase 2 (done): `/calendar` month view + event form + availability engine (`src/lib/scheduling`). Phase 3 (done): `/recommendations` with Open-Meteo weather, demo venues, optional LLM text. Not built yet: Google Calendar OAuth, live Places/Maps, per-user preferences UI, tests.
