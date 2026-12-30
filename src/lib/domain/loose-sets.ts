import { workSets } from "./strength";
import type { LiftSession } from "./types";

/** Een set die je zelf toevoegde, voor oefeningen die niet in EGYM zitten. */
export type LooseSet = { id: string; date: string; exerciseId: string; name: string; equipment: string; weightKg: number; reps: number };
export type LooseExercise = { exerciseId: string; name: string; perHand: boolean; /** Kan met wat je thuis hebt, dus zonder kabel, stang of apparaat. */ home: boolean; weightKg: number; reps: number; /** De sets van vandaag, op volgorde. */ today: LooseSet[] };

/** Losse gewichten noteer je per hand, al het andere als totaal. */
export const perHand = (equipment: string) => equipment === "Dumbbells";
export const cleanName = (name: string) => name.replace(/ \((machine|dumbbell)\)$/, "");

const HOME = ["Dumbbells", "Dumbbell", "Lichaamsgewicht"];

/** Per oefening je laatste set, om hem in één tik te herhalen. Wat je het laatst deed staat bovenaan. `sets` loopt van oud naar nieuw. */
export function looseExercises(sets: LooseSet[], today: string): LooseExercise[] {
  const by = new Map<string, LooseSet[]>();
  for (const s of sets) by.set(s.exerciseId, [...(by.get(s.exerciseId) ?? []), s]);
  return [...by.values()].sort((a, b) => b.at(-1)!.date.localeCompare(a.at(-1)!.date)).slice(0, 6).map((l) => { const s = l.at(-1)!; return { exerciseId: s.exerciseId, name: cleanName(s.name), perHand: perHand(s.equipment), home: HOME.includes(s.equipment), weightKg: s.weightKg, reps: s.reps, today: l.filter((x) => x.date === today) }; });
}
/** Wat je de vorige keer op een oefening deed, ook uit EGYM, om het formulier mee in te vullen. */
export function lastSets(lifts: LiftSession[]): Record<string, { weightKg: number; reps: number }> {
  const out: Record<string, { weightKg: number; reps: number }> = {};
  for (const l of [...lifts].sort((a, b) => a.date.localeCompare(b.date))) { const s = workSets(l).at(-1); if (s) out[l.exerciseId] = { weightKg: s.weightKg, reps: s.reps }; }
  return out;
}
