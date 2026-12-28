import { addDays, weekStart } from "./dates";
import type { ActivityRow } from "./types";

/** Zo vaak per week wil je kracht en cardio doen. */
export type WeekGoal = { strength: number; cardio: number };
/** Een dag met minder cardio dan dit telt niet: kort infietsen voor een krachttraining is een warming-up. */
export const CARDIO_MIN_S = 15 * 60;

/** Dagen met kracht en dagen met cardio, van `from` tot en met `to`. Een dag met allebei telt voor allebei. */
export function weekCounts(rows: ActivityRow[], from: string, to: string): WeekGoal {
  const strength = new Set<string>(), cardio = new Map<string, number>();
  for (const r of rows) {
    if (r.date < from || r.date > to || r.loose) continue;
    if (r.category === "strength") strength.add(r.date); else cardio.set(r.date, (cardio.get(r.date) ?? 0) + r.durationS);
  }
  return { strength: strength.size, cardio: [...cardio.values()].filter((s) => s >= CARDIO_MIN_S).length };
}
/** De stand over de laatste 7 dagen, vandaag meegerekend. Zo begint maandag niet weer op nul. */
export const lastWeek = (rows: ActivityRow[], today: string) => weekCounts(rows, addDays(today, -6), today);
export const goalMet = (n: WeekGoal, goal: WeekGoal) => n.strength >= goal.strength && n.cardio >= goal.cardio;

/** In hoeveel van de laatste `n` volledige weken (maandag tot en met zondag) het weekdoel is gehaald. Weken van voor je eerste activiteit tellen niet mee. */
export function goalWeeks(rows: ActivityRow[], today: string, goal: WeekGoal, n = 4): { met: number; total: number } {
  const first = rows.reduce((m, r) => (r.date < m ? r.date : m), today), end = weekStart(today);
  const weeks = Array.from({ length: n }, (_, i) => addDays(end, -7 * (i + 1))).filter((w) => addDays(w, 6) >= first);
  return { met: weeks.filter((w) => goalMet(weekCounts(rows, w, addDays(w, 6)), goal)).length, total: weeks.length };
}
