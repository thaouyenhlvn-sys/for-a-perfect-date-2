import type { Source } from "./types";
export type Weather = { source: Source; tempC: number; rainPct: number; note: string };
// Approximate Hanoi monthly climate (mean temp C, share of rainy days %). A baseline, NOT a forecast.
const BASE = [[17,35],[18,40],[20.5,45],[24,50],[27.5,55],[29.5,65],[29.8,70],[29,75],[27.8,65],[25,45],[21.5,30],[18,25]];
export async function getWeather(dateISO: string, lat = 21.0278, lon = 105.8342): Promise<Weather> {
  const days = (Date.parse(dateISO) - Date.now()) / 864e5;
  if (days <= 15) {
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,precipitation_probability_max&timezone=Asia%2FHo_Chi_Minh&start_date=${dateISO}&end_date=${dateISO}`;
      const r = await fetch(u, { next: { revalidate: 3600 } });
      if (r.ok) { const j = await r.json(); return { source: "live", tempC: j.daily.temperature_2m_max[0], rainPct: j.daily.precipitation_probability_max[0] ?? 0, note: "Open-Meteo forecast" }; }
    } catch { /* fall through to baseline */ }
  }
  const [t, p] = BASE[Number(dateISO.slice(5, 7)) - 1];
  return { source: "climate-baseline", tempC: t, rainPct: p, note: "Seasonal climate baseline (approximate), not a forecast" };
}
