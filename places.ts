import type { Source } from "./types";
export type Venue = { id: string; name: string; kind: "activity" | "food"; indoor: boolean; lat: number; lon: number; mins: number; priceVnd: number; source: Source };
// DEMO sample set. Prices are unverified sample estimates; opening hours and ratings are intentionally absent.
const d = (id: string, name: string, kind: Venue["kind"], indoor: boolean, lat: number, lon: number, mins: number, priceVnd: number): Venue => ({ id, name, kind, indoor, lat, lon, mins, priceVnd, source: "demo" });
export const DEMO_VENUES: Venue[] = [
  d("hoan-kiem", "Walk around Hoan Kiem Lake", "activity", false, 21.0285, 105.8522, 90, 0),
  d("west-lake", "West Lake sunset stroll", "activity", false, 21.0583, 105.823, 90, 0),
  d("literature", "Temple of Literature", "activity", false, 21.0287, 105.8355, 90, 60000),
  d("ethnology", "Vietnam Museum of Ethnology", "activity", true, 21.0408, 105.7986, 120, 80000),
  d("cinema", "Cinema (check showtimes)", "activity", true, 21.0115, 105.8497, 150, 250000),
  d("eggcoffee", "Egg coffee in the Old Quarter", "food", true, 21.0337, 105.8528, 60, 120000),
  d("bunCha", "Bun cha dinner", "food", true, 21.017, 105.8566, 75, 200000),
];
export async function searchVenues(): Promise<Venue[]> { return DEMO_VENUES; } // Phase-4: swap for Google Places / OSM when keys exist
