import { supabaseServer } from "./supabase-server";
import { isDemoMode } from "../env";
import type { Person } from "../recommendation/engine";
const wk = (s: string, e: string, label: string, id: string): Person["events"][number] => ({ startsAt: `2026-12-01T${s}:00+07:00`, endsAt: `2026-12-01T${e}:00+07:00`, status: "busy", recurrence: { freq: "weekdays" } });
export async function getCalendars(): Promise<{ demo: boolean; people: Person[] }> {
  if (isDemoMode()) return { demo: true, people: [
    { id: "a", label: "Demo A (classes)", confirmed: true, events: [wk("08:00", "16:00", "", "a")] },
    { id: "b", label: "Demo B (work)", confirmed: true, events: [wk("09:00", "17:30", "", "b")] } ] };
  const sb = supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (!user) return { demo: false, people: [] };
  const { data: m } = await sb.from("partnership_members").select("user_id, calendar_status");
  const { data: ev } = await sb.from("shared_events").select("owner_id, status, starts_at, ends_at, recurrence"); // partner-safe view
  return { demo: false, people: (m ?? []).map((x) => ({ id: x.user_id, label: x.user_id === user.id ? "You" : "Partner", confirmed: x.calendar_status === "confirmed",
    events: (ev ?? []).filter((e) => e.owner_id === x.user_id).map((e) => ({ startsAt: e.starts_at, endsAt: e.ends_at, status: e.status, recurrence: e.recurrence })) })) };
}
