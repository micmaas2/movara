import { weeklySlope, movingAverage, weightVerdict } from "./body";
import { addDays } from "./dates";
import { fitnessChange, fitnessLine, VO2_STEP } from "./fitness";
import { untested, type CoachData } from "./insights";
import { progress } from "./strength";
import { SAME, strengthTrends } from "./strength-tests";
import type { ActivityRow } from "./types";

/** Vooruit, gelijk of achteruit. Null: daar zijn nog te weinig gegevens voor. */
export type Direction = "up" | "same" | "down" | null;
export type VerdictRow = { key: "kracht" | "cardio" | "gewicht"; label: string; text: string; direction: Direction };
export type Verdict = { title: string; rows: VerdictRow[] };

const nl = (n: number, d = 1) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: d }).format(n);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const direction = (change: number): Direction => (change >= SAME ? "up" : change <= -SAME ? "down" : "same");

function strength(d: CoachData): VerdictRow {
  const tests = strengthTrends(d.tests, d.today).map((t) => t.change).filter((c): c is number => c !== null);
  const other = untested(d).filter((h) => h.at(-1)!.date >= addDays(d.today, -28)).map((h) => progress(h, d.today)?.change).filter((c): c is number => c !== undefined);
  const all = [...tests, ...other], up = all.filter((c) => c >= SAME).length, row = { key: "kracht", label: "Kracht" } as const;
  if (!all.length) return { ...row, text: "Nog te weinig metingen", direction: null };
  return { ...row, text: up ? `Sterker op ${up} van ${all.length} ${other.length ? "oefeningen" : "apparaten"}` : "Nergens duidelijk sterker", direction: direction(mean(all)) };
}

/** Minuten cardio per week in de laatste vier weken, en in de vier weken ervoor. */
export function cardioMinutes(rows: ActivityRow[], today: string): { now: number; before: number } {
  const per = (from: number, to: number) => rows.filter((r) => r.category !== "strength" && r.date > addDays(today, -from) && r.date <= addDays(today, -to)).reduce((n, r) => n + r.durationS, 0) / 60 / 4;
  return { now: per(28, 0), before: per(56, 28) };
}
/** Conditie blijkt uit de VO2 max van je horloge, of anders uit hoe ver je per hartslag komt bij het lopen. Minuten zeggen wat je deed, niet of je fitter bent. */
function cardio(d: CoachData): VerdictRow {
  const runs = d.activities.filter((a) => a.category === "run" && a.avgHr && (a.distanceM ?? 0) >= 2000), row = { key: "cardio", label: "Cardio" } as const;
  const vo2 = fitnessChange(d.activities, d.today);
  if (vo2) {
    const dir: Direction = vo2.change >= VO2_STEP ? "up" : vo2.change <= -VO2_STEP ? "down" : "same";
    return { ...row, text: dir === "same" ? `VO2 max blijft rond de ${nl(vo2.now)}` : `VO2 max van ${nl(vo2.from)} naar ${nl(vo2.now)}`, direction: dir };
  }
  const beat = (from: number, to: number) => runs.filter((a) => a.date > addDays(d.today, -from) && a.date <= addDays(d.today, -to)).map((a) => a.distanceM! / ((a.durationS / 60) * a.avgHr!));
  const now = beat(28, 0), before = beat(84, 28);
  if (now.length >= 3 && before.length >= 3) {
    const dir = direction(mean(now) / mean(before) - 1);
    return { ...row, text: dir === "up" ? "Sneller bij dezelfde hartslag" : dir === "down" ? "Langzamer bij dezelfde hartslag" : "Even snel bij dezelfde hartslag", direction: dir };
  }
  const m = Math.round(cardioMinutes(d.activities, d.today).now), last = fitnessLine(d.activities, d.today).at(-1), week = m ? `${m} min per week` : "geen in vier weken";
  return { ...row, text: last ? `VO2 max ${nl(last.value)}, ${week}` : week[0].toUpperCase() + week.slice(1), direction: null };
}

function weight(d: CoachData): VerdictRow {
  const pts = d.weights.filter((w) => w.date > addDays(d.today, -35)), s = weeklySlope(pts), row = { key: "gewicht", label: "Gewicht" } as const;
  if (!s) return { ...row, text: "Nog te weinig metingen", direction: null };
  const v = weightVerdict(d.goal, movingAverage(pts).at(-1)!.value, s.perWeek), flat = Math.abs(s.perWeek) < 0.05;
  const text = flat ? "Blijft gelijk" : `${s.perWeek > 0 ? "+" : "−"}${nl(Math.abs(s.perWeek), 2)} kg per week`;
  return { ...row, text: v ? `${text}, ${v === "ok" ? "past bij je doel" : "past niet bij je doel"}` : text, direction: v === "ok" ? "up" : v ? "down" : null };
}

/** Het antwoord op "word ik beter?": één zin, met de drie onderdelen waar hij op rust. */
export function verdict(d: CoachData): Verdict {
  const k = strength(d), c = cardio(d), w = weight(d), fitter = c.direction === "up";
  const title = k.direction === "up" ? (fitter ? "Je wordt sterker en fitter" : "Je wordt sterker")
    : k.direction === "same" ? (fitter ? "Je wordt fitter, je kracht blijft gelijk" : "Je kracht blijft ongeveer gelijk")
    : k.direction === "down" ? (fitter ? "Je wordt fitter, maar je kracht loopt terug" : "Je kracht loopt terug")
    : fitter ? "Je wordt fitter" : "Nog te weinig gegevens voor een conclusie";
  return { title, rows: [k, c, w] };
}
