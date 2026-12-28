import { addDays } from "./dates";
import { enoughSets, muscleStats } from "./strength";
import { MUSCLE_IDS, type ActivityRow, type LiftSession, type MuscleId } from "./types";

type Share = Partial<Record<MuscleId, number>>;
/**
 * Hoe zwaar een spiergroep meedoet per minuut, van 0 tot 1. Ruwe schatting op basis van welke spieren het meeste werk
 * doen, bedoeld om te vergelijken en niet om te meten.
 */
const BY_CATEGORY: Partial<Record<ActivityRow["category"], Share>> = {
  run: { calves: 1, quads: 1, hamstrings: 0.75, glutes: 0.75, abs: 0.25 },
  walk: { calves: 0.5, glutes: 0.5, quads: 0.4, hamstrings: 0.4 },
  ride: { quads: 1, glutes: 0.75, hamstrings: 0.5, calves: 0.5 },
  swim: { back: 1, lower_back: 0.5, shoulders: 1, chest: 0.5, triceps: 0.5, abs: 0.5, biceps: 0.25, quads: 0.25, glutes: 0.25 },
};
/** Bij "Overig" zegt het icoon om wat voor sport het gaat. Een groepsles of onbekende sport is niet toe te wijzen. */
const BY_ICON: Record<string, Share> = {
  ball: { quads: 1, hamstrings: 0.75, calves: 0.75, glutes: 0.75, abs: 0.25 },
  racket: { quads: 0.75, calves: 0.75, shoulders: 0.75, glutes: 0.5, hamstrings: 0.5, abs: 0.5, back: 0.25, lower_back: 0.25, biceps: 0.25, triceps: 0.25 },
  yoga: { abs: 0.5, back: 0.5, lower_back: 0.5, shoulders: 0.25, glutes: 0.25, hamstrings: 0.25 },
};
export const ATTENTION_DAYS = 28, WEEK_DAYS = 7;

/** Genoeg per week: 4 sets waar de nadruk ligt en 2 elders (`enoughSets`), 20 minuten zwaar meedoen bij cardio, of een mengsel. Een vuistregel. */
export const ENOUGH_MINUTES = 20;

export type Attention = {
  /** Aantal activiteiten dat meetelt, en dat niet aan spieren toe te wijzen is. */
  counted: number; skipped: number;
  /** Gemiddeld per week. Kracht: sets. Cardio: seconden, gewogen naar hoe zwaar de spier meedoet. Van meeste naar minste; `level` is 1 als het genoeg is, en anders hoe ver je bent. */
  muscles: { id: MuscleId; value: number; level: number }[];
};
/** Overal in de app hetzelfde oordeel over een spier. */
export const enoughWord = (level: number) => (level >= 1 ? "Genoeg" : level > 0 ? "Te weinig" : "Niets");
/** Eén sport uit de cardio: hoe vaak, hoe lang en wanneer voor het laatst. `muscles` staat op volgorde van aandeel en is leeg als de sport niet toe te wijzen is. */
export type CardioSource = { id: string; name: string; icon: string; category: ActivityRow["category"]; count: number; seconds: number; last: string; muscles: MuscleId[] };
/** Uit welke activiteiten het cardiofiguur bestaat, van meeste naar minste tijd. */
export function cardioSources(activities: ActivityRow[], today: string, days = ATTENTION_DAYS): CardioSource[] {
  const by = new Map<string, CardioSource>();
  for (const a of activities) {
    if (a.category === "strength" || a.date <= addDays(today, -days) || a.date > today) continue;
    const share = BY_CATEGORY[a.category] ?? BY_ICON[a.icon] ?? {};
    const s = by.get(a.typeId) ?? { id: a.typeId, name: a.typeName, icon: a.icon, category: a.category, count: 0, seconds: 0, last: a.date, muscles: MUSCLE_IDS.filter((m) => share[m]).sort((x, y) => share[y]! - share[x]!) };
    by.set(a.typeId, { ...s, count: s.count + 1, seconds: s.seconds + a.durationS, last: a.date > s.last ? a.date : s.last });
  }
  return [...by.values()].sort((a, b) => b.seconds - a.seconds);
}
function rank(counted: number, skipped: number, value: (m: MuscleId) => number, enough: (m: MuscleId) => number): Attention {
  return { counted, skipped, muscles: MUSCLE_IDS.map((id) => ({ id, value: value(id), level: Math.min(1, value(id) / enough(id)) })).sort((a, b) => b.value - a.value) };
}

/** Hoeveel aandacht elke spiergroep kreeg in de laatste `days` dagen, vandaag meegerekend. */
export function muscleAttention(activities: ActivityRow[], lifts: LiftSession[], today: string, days = ATTENTION_DAYS): { cardio: Attention; strength: Attention; both: Attention } {
  const recent = (d: string) => d > addDays(today, -days) && d <= today, acts = activities.filter((a) => recent(a.date));
  const seconds = Object.fromEntries(MUSCLE_IDS.map((m) => [m, 0])) as Record<MuscleId, number>, cardio = acts.filter((a) => a.category !== "strength");
  let counted = 0;
  for (const a of cardio) {
    const share = BY_CATEGORY[a.category] ?? BY_ICON[a.icon];
    if (!share) continue;
    counted++;
    for (const m of MUSCLE_IDS) seconds[m] += a.durationS * (share[m] ?? 0);
  }
  const l = lifts.filter((x) => recent(x.date)), stats = muscleStats(l), withSets = new Set(l.map((x) => x.activityId));
  const sets = Object.fromEntries(MUSCLE_IDS.map((m) => [m, stats[m].sets])) as Record<MuscleId, number>;
  const weeks = days / 7, c = rank(counted, cardio.length - counted, (m) => seconds[m] / weeks, () => ENOUGH_MINUTES * 60), k = rank(withSets.size, acts.filter((a) => a.category === "strength" && !withSets.has(a.id)).length, (m) => sets[m] / weeks, enoughSets);
  // Samen: het deel dat kracht dekt plus het deel dat cardio dekt.
  return { cardio: c, strength: k, both: rank(c.counted + k.counted, c.skipped + k.skipped, (m) => sets[m] / weeks / enoughSets(m) + seconds[m] / weeks / (ENOUGH_MINUTES * 60), () => 1) };
}
