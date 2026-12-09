"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/db/supabase-server";
import { hasSupabase } from "@/lib/env";

export async function authAction(fd: FormData) {
  if (!hasSupabase()) redirect("/dashboard");
  const sb = supabaseServer();
  const email = String(fd.get("email")), password = String(fd.get("password"));
  const mode = String(fd.get("mode"));
  const { error } = mode === "signup" ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect("/onboarding");
}
export async function createPartnershipAction(fd: FormData) {
  const { error } = await supabaseServer().rpc("create_partnership", { p_city: String(fd.get("city") || "Hanoi") });
  if (error) redirect(`/onboarding?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard");
}
export async function joinPartnershipAction(fd: FormData) {
  const { error } = await supabaseServer().rpc("join_partnership", { p_code: String(fd.get("code")).trim().toUpperCase() });
  if (error) redirect(`/onboarding?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard");
}
export async function signOutAction() { await supabaseServer().auth.signOut(); redirect("/login"); }
export async function setLocaleAction(fd: FormData) { cookies().set("locale", String(fd.get("locale")) === "vi" ? "vi" : "en", { path: "/", maxAge: 31536000 }); redirect("/dashboard"); }

export async function addEventAction(fd: FormData) {
  const sb = supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from("my_partnership").select("partnership_id").maybeSingle();
  if (!user || !p) redirect("/onboarding");
  const freq = String(fd.get("freq") || ""), until = String(fd.get("until") || "");
  const days = fd.getAll("days").map(Number);
  const { error } = await sb.from("events").insert({
    partnership_id: p.partnership_id, owner_id: user.id, title: String(fd.get("title")),
    category: String(fd.get("category")), status: String(fd.get("status")),
    starts_at: `${fd.get("start")}:00+07:00`, ends_at: `${fd.get("end")}:00+07:00`, // local time, Asia/Ho_Chi_Minh
    recurrence: freq ? { freq, days: freq === "custom" ? days : undefined, until: until || undefined } : null,
    private_description: String(fd.get("notes") || "") || null, share_title: fd.get("share") === "on" });
  redirect(error ? `/calendar?error=${encodeURIComponent(error.message)}` : "/calendar");
}
export async function confirmCalendarAction() {
  const sb = supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (user) await sb.from("partnership_members").update({ calendar_status: "confirmed" }).eq("user_id", user.id);
  redirect("/calendar");
}
