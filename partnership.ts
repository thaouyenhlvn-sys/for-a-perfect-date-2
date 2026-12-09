import { supabaseServer } from "./supabase-server";
export type Membership = { partnership_id: string; invite_code: string; member_count: number };
export async function getMyPartnership(): Promise<Membership | null> {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("my_partnership").select("partnership_id, invite_code, member_count").maybeSingle();
  return (data as Membership) ?? null;
}
