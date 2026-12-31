import type { Obj } from "./garmin-parse";
import type { WatchDay } from "./recovery-day";

const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
const mins = (v: unknown) => { const s = num(v, 0, 86_400); return s === null ? null : Math.round(s / 60); };
const time = (v: unknown) => { const t = typeof v === "string" ? Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(v) ? v : `${v.replace(" ", "T")}Z`) : v; return num(t, 1e12, 1e13); };
/** Een nacht hoort bij de dag van wakker worden, stress en Body Battery bij de kalenderdag. Wat ontbreekt blijft leeg. */
export function toWatch(nights: Obj[], days: Obj): WatchDay[] {
  const out = new Map<string, WatchDay>(), at = (date: string) => out.get(date) ?? out.set(date, { date, deepMin: null, lightMin: null, remMin: null, awakeMin: null, sleepStart: null, sleepEnd: null, breaths: null, stress: null, stressHighMin: null, battery: null }).get(date)!;
  const ok = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
  for (const o of nights) {
    const v = (o.values as Obj | undefined) ?? o, date = String(o.calendarDate ?? v.calendarDate ?? ""), from = time(v.sleepStartTimestampGMT), to = time(v.sleepEndTimestampGMT);
    if (!ok(date) || !num(v.sleepTimeSeconds, 1, 86_400) || !(from && to && to > from)) continue;
    const b = num(v.averageRespirationValue, 4, 40);
    Object.assign(at(date), { deepMin: mins(v.deepSleepSeconds), lightMin: mins(v.lightSleepSeconds), remMin: mins(v.remSleepSeconds), awakeMin: mins(v.awakeSleepSeconds), sleepStart: from, sleepEnd: to, breaths: b && Math.round(b * 10) / 10 });
  }
  for (const [date, x] of Object.entries(days)) {
    if (!ok(date) || !x || typeof x !== "object") continue;
    const o = x as Obj, curve = (Array.isArray(o.battery) ? o.battery : []).flatMap((p): [number, number][] => { const t = Array.isArray(p) && time(p[0]), l = Array.isArray(p) ? num(p[1], 0, 100) : null; return t && l !== null ? [[t, l]] : []; }).sort((a, b) => a[0] - b[0]);
    // Garmin geeft -1 of -2 als er te weinig gemeten is.
    Object.assign(at(date), { stress: num(o.stress, 0, 100), stressHighMin: num(o.stressHigh, 0, 1440), battery: curve.length ? curve : null });
  }
  return [...out.values()].sort((a, b) => a.date.localeCompare(b.date));
}
