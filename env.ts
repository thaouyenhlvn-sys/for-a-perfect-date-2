// Server/client-safe config. Secrets are only read on the server.
export const config = {
  city: process.env.NEXT_PUBLIC_DEFAULT_CITY ?? "Hanoi",
  tz: process.env.NEXT_PUBLIC_DEFAULT_TZ ?? "Asia/Ho_Chi_Minh",
  currency: process.env.NEXT_PUBLIC_DEFAULT_CURRENCY ?? "VND",
  locale: (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en") as "en" | "vi",
  planStart: process.env.NEXT_PUBLIC_PLAN_START ?? "2026-12-01",
  planEnd: process.env.NEXT_PUBLIC_PLAN_END ?? "2027-12-31",
};
export const hasSupabase = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
/** Demo Mode = no Supabase credentials. Shown as a banner in the UI. */
export const isDemoMode = () => !hasSupabase();
