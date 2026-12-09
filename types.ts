// Swappable adapter contracts. Real adapters arrive in Phase 3; each falls back to a labeled demo adapter.
export type Source = "live" | "demo" | "climate-baseline";
export interface WeatherAdapter { forecast(lat: number, lon: number, dateISO: string): Promise<{ source: Source; tempC: number; rainPct: number } | null>; }
export interface MapsAdapter { route(from: [number, number], to: [number, number]): Promise<{ source: Source; minutes: number; km: number } | null>; }
export interface PlacesAdapter { search(q: { lat: number; lon: number; kind: string }): Promise<{ source: Source; id: string; name: string }[]>; }
export interface CalendarAdapter { busy(userId: string, fromISO: string, toISO: string): Promise<{ start: string; end: string }[] | null>; }
export interface LlmAdapter { explain(prompt: string): Promise<string | null>; }
const keyed = (k?: string) => Boolean(k && k.length);
export const integrationStatus = () => ({
  weather: "live" as const, // Open-Meteo is keyless for non-commercial use
  maps: keyed(process.env.GOOGLE_MAPS_API_KEY) ? "live" : "demo",
  places: keyed(process.env.GOOGLE_PLACES_API_KEY) ? "live" : "demo",
  calendar: keyed(process.env.GOOGLE_OAUTH_CLIENT_ID) ? "live" : "demo",
  llm: keyed(process.env.LLM_API_KEY) ? "live" : "demo",
});
