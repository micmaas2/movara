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

/** De lichaamsmetingen van COMMIT: per soort een lijst met dagen. Vet telt alleen op een dag met een gewicht. */
export function commitWeights(body: Obj[]): IncomingWeight[] {
  const of = (type: string) => body.filter((x) => x.type === type).flatMap((x) => (Array.isArray(x.history) ? (x.history as Obj[]) : [])).filter((x) => x && isDate(x.date));
  const fat = new Map(of("BODY_FAT_PERCENT").map((x) => [x.date, x.value]));
  return of("WEIGHT_KG").flatMap((x) => row(x.date, x.value, fat.get(x.date)));
}
