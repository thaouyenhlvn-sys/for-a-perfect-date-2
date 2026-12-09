import Link from "next/link";
import { getCalendars } from "@/lib/db/events";
import { recommend } from "@/lib/recommendation/engine";
import { explain } from "@/lib/integrations/llm";
import { local } from "@/lib/scheduling/engine";
import { config } from "@/lib/env";
const vnd = (n: number) => new Intl.NumberFormat("vi-VN").format(n) + " VND";
const hm = (t: number) => local(t).slice(11, 16);
export default async function Recs() {
  const { people, demo } = await getCalendars();
  const plans = await recommend(people, config.planEnd);
  const texts = await Promise.all(plans.map((p) => explain(`${p.date} ${hm(p.start)}-${hm(p.end)}; stops: ${p.stops.map((s) => s.name).join(", ")}; weather ${p.weather.tempC}C, rain ${p.weather.rainPct}% (${p.weather.note})`)));
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Date ideas</h1>
      <Link href="/calendar" className="text-sm underline">Back to calendar</Link>
      {demo && <p className="text-sm">Demo data: sample calendars and sample venues. Prices are unverified estimates; opening hours are not checked.</p>}
      {plans.length < 3 && <p role="status" className="text-sm">Only {plans.length} plan(s) found. {people.length < 2 ? "Your partner has not joined yet, so shared availability is unknown." : "There is not enough shared free time yet. Add or update calendars."}</p>}
      {plans.map((p, i) => (
        <article key={p.date} className="space-y-1 rounded bg-white p-4">
          <h2 className="font-display text-xl">{p.date}, {hm(p.start)} to {hm(p.end)}</h2>
          <p className="text-sm">{p.confirmed ? "Confirmed availability" : "Unconfirmed availability: finish both calendars before booking."}</p>
          <p className="text-sm">{p.weather.tempC}°C, rain chance {p.weather.rainPct}%. Source: {p.weather.note}.</p>
          <ol className="list-decimal pl-5 text-sm">{p.stops.map((s) => <li key={s.id}>{s.name} (about {s.travelMin} min travel estimate, {s.mins} min there{s.priceVnd ? `, ~${vnd(s.priceVnd)} sample` : ", free"})</li>)}</ol>
          <p className="text-sm">Estimated cost: {vnd(p.costVnd)} (unverified).</p>
          {texts[i] && <p className="text-sm italic">{texts[i]}</p>}
        </article>))}
    </div>
  );
}
