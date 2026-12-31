import { addDays } from "./dates";
import type { DayValue } from "./body";

/** Wat het horloge over één dag weet. Tijden in milliseconden. `battery` is het verloop van Body Battery: Garmin geeft per dag alleen een paar punten. */
export type WatchDay = {
  date: string; deepMin: number | null; lightMin: number | null; remMin: number | null; awakeMin: number | null; sleepStart: number | null; sleepEnd: number | null;
  breaths: number | null; stress: number | null; stressHighMin: number | null; battery: [number, number][] | null;
};
export type MetricKey = "rust" | "slaap" | "score" | "wakker" | "opladen" | "verbruik" | "stress" | "adem";
export type RecoveryState = "goed" | "normaal" | "minder";
export type RecoveryMetric = { key: MetricKey; points: DayValue[]; now: DayValue | null; /** Je middelste waarde van de zes weken ervoor. */ usual: number | null; state: RecoveryState | null };

const HOUR = 3_600_000, round1 = (n: number) => Math.round(n * 10) / 10, clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Eigen schatting van 0 tot 100, want niet elk horloge geeft een slaapscore door. Duur telt voor 40 (niets onder 4 uur, vol vanaf 9 uur), diepe slaap
 * voor 20 (vol vanaf een kwart van de nacht), REM voor 20 (vol vanaf 27%) en doorslapen voor 20 (niets vanaf een uur wakker). Streng genoeg dat
 * gewone nachten van elkaar verschillen: met een jaar echte nachten lagen twee van de drie tussen 76 en 90.
 */
export function sleepScore(minutes: number, w: Pick<WatchDay, "deepMin" | "remMin" | "awakeMin">): number | null {
  if (w.deepMin === null || w.remMin === null || w.awakeMin === null || minutes <= 0) return null;
  return Math.round(40 * clamp((minutes - 240) / 300) + 20 * clamp(w.deepMin / minutes / 0.25) + 20 * clamp(w.remMin / minutes / 0.27) + 20 * clamp((60 - w.awakeMin) / 60));
}

/** Body Battery op een moment, recht getrokken tussen de punten van Garmin. Buiten de punten of over een gat van meer dan 14 uur: onbekend. */
export function levelAt(curve: [number, number][], t: number): number | null {
  const i = curve.findIndex((p) => p[0] >= t);
  if (i < 0 || (i === 0 && curve[0][0] !== t)) return null;
  if (curve[i][0] === t) return curve[i][1];
  const [a, b] = [curve[i - 1], curve[i]];
  return b[0] - a[0] > 14 * HOUR ? null : a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
}
export const batteryCurve = (days: WatchDay[]) => days.flatMap((d) => d.battery ?? []).sort((a, b) => a[0] - b[0]);

export type BatteryDay = { date: string; wake: number; /** Punten per uur erbij in de nacht. */ charge: number; /** Punten per uur eraf, van opstaan tot slapen. */ drain: number | null };
/** Hoe snel je Body Battery oplaadt en leegloopt. Verbruik kan pas als ook de volgende nacht bekend is. Een dutje of rustig zitten remt het verbruik. */
export function batteryDays(days: WatchDay[]): BatteryDay[] {
  const curve = batteryCurve(days), by = new Map(days.map((d) => [d.date, d]));
  return days.flatMap((d) => {
    if (!d.sleepStart || !d.sleepEnd || d.sleepEnd - d.sleepStart < 2 * HOUR) return [];
    const low = levelAt(curve, d.sleepStart), wake = levelAt(curve, d.sleepEnd), bed = by.get(addDays(d.date, 1))?.sleepStart ?? null;
    if (low === null || wake === null) return [];
    const end = bed && bed - d.sleepEnd > 4 * HOUR && bed - d.sleepEnd < 24 * HOUR ? levelAt(curve, bed) : null;
    return [{ date: d.date, wake: Math.round(wake), charge: round1((wake - low) / ((d.sleepEnd - d.sleepStart) / HOUR)), drain: end === null ? null : round1((wake - end) / ((bed! - d.sleepEnd) / HOUR)) }];
  });
}

const at = (sorted: number[], q: number) => { const i = (sorted.length - 1) * q, lo = Math.floor(i); return sorted[lo] + (sorted[Math.ceil(i)] - sorted[lo]) * (i - lo); };
/** Kleinste verschil met normaal dat iets betekent, zodat iemand met heel gelijke dagen niet bij elke tik een signaal krijgt. */
const MIN: Record<MetricKey, number> = { rust: 2, slaap: 30, score: 5, wakker: 5, opladen: 0.5, verbruik: 0.3, stress: 3, adem: 1 };
const LOW_IS_GOOD = new Set<MetricKey>(["rust", "verbruik", "stress", "adem"]);
export const BASE_DAYS = 42, BASE_MIN = 14;
/** Hoogstens één op de zes gewone dagen ligt lager dan deze grens, en één op de zes hoger. */
export function compare(key: MetricKey, points: DayValue[], day: string): RecoveryMetric {
  const now = points.find((p) => p.date === day) ?? null, base = points.filter((p) => p.date < day && p.date >= addDays(day, -BASE_DAYS)).map((p) => p.value).sort((a, b) => a - b);
  if (base.length < BASE_MIN) return { key, points, now, usual: null, state: null };
  const usual = round1(at(base, 0.5));
  if (!now) return { key, points, now, usual, state: null };
  const far = Math.abs(now.value - usual) >= MIN[key], high = far && now.value > at(base, 5 / 6), low = far && now.value < at(base, 1 / 6);
  return { key, points, now, usual, state: !high && !low ? "normaal" : high === LOW_IS_GOOD.has(key) ? "minder" : "goed" };
}

export type RecoveryView = { date: string; metrics: Record<MetricKey, RecoveryMetric>; verdict: { state: RecoveryState | null; title: string; text: string }; curve: { points: [number, number][]; nights: [number, number][] } };
type Input = { today: string; sleep: { date: string; minutes: number }[]; recovery: { date: string; restingHr: number | null }[]; watch?: WatchDay[] };
const NAME: Record<MetricKey, string> = { rust: "je rusthartslag", slaap: "je slaapduur", score: "je slaap", wakker: "je Body Battery bij het opstaan", opladen: "het opladen in de nacht", verbruik: "het verbruik van gisteren", stress: "je stress van gisteren", adem: "je ademhaling in de nacht" };
const and = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} en ${xs.at(-1)}`), up = (t: string) => t[0].toUpperCase() + t.slice(1);
/** Metingen die over hetzelfde gaan tellen samen één keer mee in het oordeel. */
const GROUPS: MetricKey[][] = [["rust"], ["slaap", "score"], ["wakker", "opladen"], ["verbruik"], ["stress"], ["adem"]];

/** Hoe je er vandaag voor staat, tegenover je eigen laatste zes weken. Stress en verbruik zijn van gisteren, want vandaag is nog niet om. */
export function recoveryView(d: Input): RecoveryView | null {
  const watch = (d.watch ?? []).filter((w) => w.date <= d.today).sort((a, b) => a.date.localeCompare(b.date));
  if (!watch.length) return null;
  const by = new Map(watch.map((w) => [w.date, w])), nights = d.sleep.filter((s) => s.date <= d.today), bat = batteryDays(watch), y = addDays(d.today, -1);
  const pick = (f: (w: WatchDay) => number | null) => watch.flatMap((w) => { const v = f(w); return v === null ? [] : [{ date: w.date, value: v }]; });
  const metrics: RecoveryView["metrics"] = {
    rust: compare("rust", d.recovery.flatMap((r) => (r.restingHr && r.date <= d.today ? [{ date: r.date, value: r.restingHr }] : [])), d.today),
    slaap: compare("slaap", nights.map((s) => ({ date: s.date, value: s.minutes })), d.today),
    score: compare("score", nights.flatMap((s) => { const w = by.get(s.date), v = w ? sleepScore(s.minutes, w) : null; return v === null ? [] : [{ date: s.date, value: v }]; }), d.today),
    wakker: compare("wakker", bat.map((b) => ({ date: b.date, value: b.wake })), d.today),
    opladen: compare("opladen", bat.map((b) => ({ date: b.date, value: b.charge })), d.today),
    verbruik: compare("verbruik", bat.flatMap((b) => (b.drain === null ? [] : [{ date: b.date, value: b.drain }])), y),
    stress: compare("stress", pick((w) => (w.date < d.today ? w.stress : null)), y),
    adem: compare("adem", pick((w) => w.breaths), d.today),
  };
  const judged = GROUPS.map((g) => g.map((k) => metrics[k]).filter((m) => m.state)).filter((g) => g.length);
  const bad = judged.flatMap((g) => g.find((m) => m.state === "minder") ?? []), good = judged.flatMap((g) => (g.some((m) => m.state === "minder") ? [] : (g.find((m) => m.state === "goed") ?? [])));
  const names = (ms: RecoveryMetric[]) => up(and(ms.map((m) => NAME[m.key]))), are = (ms: RecoveryMetric[]) => (ms.length > 1 ? "zijn" : "is");
  const verdict: RecoveryView["verdict"] = judged.length < 3 ? { state: null, title: "Nog te weinig gegevens", text: `Na ${BASE_MIN} dagen met je horloge om, ook 's nachts, weet Movara wat voor jou normaal is.` }
    : bad.length >= 2 ? { state: "minder", title: "Minder hersteld dan normaal", text: `${names(bad)} ${are(bad)} ongunstiger dan je gewend bent. Houd het vandaag rustig.` }
    : bad.length ? { state: "normaal", title: "Ongeveer zoals normaal", text: `Alleen ${NAME[bad[0].key]} is ongunstiger dan je gewend bent.` }
    : good.length >= 2 ? { state: "goed", title: "Beter hersteld dan normaal", text: `${names(good)} ${are(good)} gunstiger dan je gewend bent.` }
    : { state: "normaal", title: "Zoals normaal", text: "Je waarden liggen rond wat voor jou gewoon is." };
  const from = addDays(d.today, -2), curve = batteryCurve(watch.filter((w) => w.date >= from));
  return { date: d.today, metrics, verdict, curve: { points: curve, nights: watch.filter((w) => w.date >= from).flatMap((w): [number, number][] => (w.sleepStart && w.sleepEnd ? [[w.sleepStart, w.sleepEnd]] : [])) } };
}
