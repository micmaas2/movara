import { movingAverage } from "./body";
import type { Obj } from "./garmin-parse";

export type IncomingWeight = { date: string; kg: number; fatPct: number | null };
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : null);
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const row = (date: unknown, kg: unknown, fat: unknown): IncomingWeight[] => {
  const w = num(kg, 25, 350), f = num(fat, 2, 75);
  return isDate(date) && w !== null ? [{ date, kg: Math.round(w * 100) / 100, fatPct: f === null ? null : Math.round(f * 10) / 10 }] : [];
};

/** Garmin, zoals data-repo/garmin.mjs het bewaart: per dag de laatste meting in kilo's. */
export const garminWeights = (list: Obj[]) => list.flatMap((x) => row(x.date, x.kg, x.fat));

/** De lichaamsmetingen van COMMIT: per soort een lijst met dagen. Vet telt alleen op een dag met een gewicht. COMMIT neemt ook je gewicht uit Garmin over, dus de meeste dagen zijn van je eigen weegschaal; vet komt alleen van de meting in de gym. */
export function commitWeights(body: Obj[]): IncomingWeight[] {
  const of = (type: string) => body.filter((x) => x.type === type).flatMap((x) => (Array.isArray(x.history) ? (x.history as Obj[]) : [])).filter((x) => x && isDate(x.date));
  const fat = new Map(of("BODY_FAT_PERCENTS").map((x) => [x.date, x.value]));
  return of("WEIGHT_KG").flatMap((x) => row(x.date, x.value, fat.get(x.date)));
}

/**
 * Vetpercentage tussen twee metingen in. Je vetvrije massa verandert langzaam, dus die trekken we recht van meting naar meting
 * (na de laatste blijft hij gelijk, hooguit `HOLD` dagen). Wat je gemiddelde gewicht daarboven zit, telt als vet. Een schatting: een kilo
 * vocht lijkt hier ook vet. Met minder dan twee metingen, of voor de eerste, is er geen schatting.
 */
const HOLD = 84, DAY = 86_400_000;
export type FatPoint = { date: string; value: number; measured: boolean };
export function estimateFat(points: { date: string; value: number; fat?: number | null }[]): FatPoint[] {
  const kg = movingAverage(points.map(({ date, value }) => ({ date, value }))), t = (d: string) => Date.parse(d) / DAY;
  const lean = points.flatMap((p, i) => (p.fat ? [{ at: t(p.date), kg: kg[i].value * (1 - p.fat / 100) }] : []));
  if (lean.length < 2) return points.flatMap((p) => (p.fat ? [{ date: p.date, value: p.fat, measured: true }] : []));
  return points.flatMap((p, i): FatPoint[] => {
    if (p.fat) return [{ date: p.date, value: p.fat, measured: true }];
    const at = t(p.date), next = lean.findIndex((x) => x.at > at), a = lean.at(next < 0 ? -1 : next - 1)!, b = lean[next];
    if (next === 0 || (next < 0 && at - a.at > HOLD)) return [];
    const dry = b ? a.kg + ((b.kg - a.kg) * (at - a.at)) / (b.at - a.at) : a.kg, pct = (1 - dry / kg[i].value) * 100;
    return pct >= 2 && pct <= 75 ? [{ date: p.date, value: Math.round(pct * 10) / 10, measured: false }] : [];
  });
}
