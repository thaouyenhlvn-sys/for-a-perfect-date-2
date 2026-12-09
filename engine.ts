// Deterministic availability engine. Default tz Asia/Ho_Chi_Minh is UTC+7 with no DST, so a fixed offset is exact.
// Other timezones need a tz library (Phase 4 note).
export const H = 3600e3, D = 24 * H, OFF = 7 * H;
export type Busy = { start: number; end: number };
export type Rec = { freq: "daily" | "weekdays" | "weekly" | "custom"; days?: number[]; until?: string } | null;
export type Ev = { startsAt: string; endsAt: string; status: "busy" | "available" | "tentative"; recurrence?: Rec };
export type Win = { start: number; end: number; score: number };
export const dow = (t: number) => new Date(t + OFF).getUTCDay();
export const local = (t: number) => new Date(t + OFF).toISOString(); // "YYYY-MM-DDTHH:mm..." in local time

/** Expand (recurring) events into busy intervals. Tentative counts as busy (conservative); 'available' does not. */
export function expand(evs: Ev[], from: number, to: number): Busy[] {
  const out: Busy[] = [];
  for (const e of evs) {
    if (e.status === "available") continue;
    const s = Date.parse(e.startsAt), dur = Date.parse(e.endsAt) - s, r = e.recurrence;
    const push = (t: number) => { if (t + dur > from && t < to) out.push({ start: t, end: t + dur }); };
    if (!r) { push(s); continue; }
    const until = r.until ? Date.parse(r.until + "T23:59:59+07:00") : to;
    for (let t = s; t <= Math.min(until, to); t += D) {
      const d = dow(t);
      const ok = r.freq === "daily" || (r.freq === "weekdays" && d >= 1 && d <= 5) || (r.freq === "weekly" && d === dow(s)) || (r.freq === "custom" && !!r.days?.includes(d));
      if (ok) push(t);
    }
  }
  return out;
}
export function merge(b: Busy[]): Busy[] {
  const s = [...b].sort((x, y) => x.start - y.start), m: Busy[] = [];
  for (const i of s) { const l = m[m.length - 1]; if (l && i.start <= l.end) l.end = Math.max(l.end, i.end); else m.push({ ...i }); }
  return m;
}
export type Opts = { dayStart: number; dayEnd: number; bufferMin: number; minDurMin: number; preferDays: number[] };
export const DEFAULTS: Opts = { dayStart: 8, dayEnd: 23, bufferMin: 30, minDurMin: 120, preferDays: [5, 6, 0] };

/** Shared free windows = complement of both partners' busy time, within daytime hours, minus buffers, >= min duration. */
export function sharedWindows(a: Busy[], b: Busy[], from: number, to: number, o: Opts = DEFAULTS): Win[] {
  const busy = merge([...a, ...b]), free: Busy[] = [];
  let cur = from;
  for (const x of busy) { if (x.start > cur) free.push({ start: cur, end: Math.min(x.start, to) }); cur = Math.max(cur, x.end); if (cur >= to) break; }
  if (cur < to) free.push({ start: cur, end: to });
  const out: Win[] = [], buf = o.bufferMin * 60e3;
  for (const f of free) for (let d = Math.floor((f.start + OFF) / D) * D - OFF; d < f.end; d += D) {
    const s = Math.max(f.start, d + o.dayStart * H) + buf, e = Math.min(f.end, d + o.dayEnd * H) - buf;
    if (e - s >= o.minDurMin * 60e3) out.push({ start: s, end: e, score: score(s, e, o) });
  }
  return out;
}
function score(s: number, e: number, o: Opts) {
  const d0 = Math.floor((s + OFF) / D) * D - OFF, ov = Math.max(0, Math.min(e, d0 + 22 * H) - Math.max(s, d0 + 17 * H));
  return (o.preferDays.includes(dow(s)) ? 2 : 0) + (ov / (5 * H)) * 2 + Math.min((e - s) / (4 * H), 1);
}
