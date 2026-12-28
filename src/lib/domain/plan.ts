import { clock, dateShort, kg, km } from "@/lib/format";
import { zoneShare } from "./fitness";
import type { CoachData } from "./insights";
import { calmTip, fit, heavier, judge, label, rest, tiredTip, tipsFor, type Signal, type SportTip } from "./sport-tip";
import { workSets } from "./strength";
import type { LiftSession } from "./types";

export type Move = "lighter" | "heavier" | "approach" | "more_sets" | "fewer_sets" | "same";
export const MOVE_LABEL: Record<Move, string> = { lighter: "Lichter", heavier: "Zwaarder", approach: "Anders", more_sets: "Extra set", fewer_sets: "Set minder", same: "Zo laten" };
/** `now` is wat je vandaag doet, `why` waarom. */
export type MachineAdvice = { id: string; name: string; move: Move; now: string; why: string };
/** `first` gaat over rust nemen en staat boven alles. */
export type GymPlan = { first: SportTip | null; machines: MachineAdvice[]; strength: SportTip[]; cardio: SportTip[] };

const ORDER: Move[] = ["lighter", "heavier", "more_sets", "fewer_sets", "approach", "same"];
const times = (n: number) => `${n} ${n === 1 ? "set" : "sets"}`;
/** Zakken je herhalingen binnen drie of meer sets ver weg, dan voegt de laatste set weinig toe. */
function dropsOff(l: LiftSession | undefined) {
  const s = l ? workSets(l) : [], first = s[0], last = s.at(-1);
  return s.length >= 3 && first.weightKg === last!.weightKg && last!.reps <= first.reps * 0.6 ? { sets: s.length, first: first.reps, last: last!.reps } : null;
}

/** Wat je in de sportschool per apparaat doet, voor elk apparaat van de laatste vier weken, met daarna wat voor de hele training geldt. */
export function gymPlan(d: CoachData, signals: Signal[] = []): GymPlan {
  const j = judge(d), calm = signals.find(rest), first = calm ? calmTip(calm) : tiredTip(d);
  const machines = j.all.map((h): MachineAdvice => {
    const t = h.at(-1)!, as = (move: Move, now: string, why: string) => ({ id: t.slug, name: t.name[0].toUpperCase() + t.name.slice(1), move, now, why }), usual = `${times(t.sets)} van ${t.reps} met ${kg(t.weight)}`;
    const heavy = j.heavy.find((x) => x.slug === t.slug), light = j.light.find((x) => x.slug === t.slug), back = j.back.find((x) => x.t.slug === t.slug), stuck = j.stuck.find((x) => x.slug === t.slug), weak = j.weak.find((x) => x.slug === t.slug);
    if (heavy) return as("lighter", `${kg(heavy.next)} in plaats van ${kg(t.weight)}`, `Vorige keer haalde je ${t.reps} herhalingen, op je andere apparaten ongeveer ${heavy.goal}.`);
    // Slecht hersteld: niets zwaarder of meer.
    if (first) return as("same", usual, "Vandaag liever niet zwaarder of meer.");
    if (light) return as("heavier", `${kg(heavier(t))} in plaats van ${kg(t.weight)}`, `Je haalde ${light.times} keer op rij al je herhalingen.`);
    if (back) return as("heavier", `${kg(fit((back.b.weight + t.weight) / 2, t))} in plaats van ${kg(t.weight)}`, `Op ${dateShort(back.b.date)} deed je ${back.b.reps} keer ${kg(back.b.weight)}. Had je een reden om te verlagen, laat het dan zo.`);
    if (weak) return as("more_sets", `2 sets van ${t.reps} met ${kg(t.weight)}`, `Je krachtmeting ging van ${kg(weak.from!.value)} naar ${kg(weak.now)}.`);
    const drop = dropsOff(j.recent.filter((l) => l.exerciseSlug === t.slug).sort((a, b) => a.date.localeCompare(b.date)).at(-1));
    if (drop) return as("fewer_sets", `${times(drop.sets - 1)} met ${kg(t.weight)}`, `Je zakte van ${drop.first} naar ${drop.last} herhalingen. Neem ook wat langer rust.`);
    if (stuck) return as("approach", `15 herhalingen met ${kg(fit(t.weight * 0.85, t))}`, `Je kracht staat hier ${stuck.stalledWeeks} weken stil. Doe dit een paar weken en bouw dan weer op.`);
    return as("same", usual, t.reps < t.target ? `Haal eerst ${t.target} herhalingen, dan kan het zwaarder.` : "Haal je dit nog een paar keer, dan kan het zwaarder.");
  }).sort((a, b) => ORDER.indexOf(a.move) - ORDER.indexOf(b.move) || a.name.localeCompare(b.name));
  const general = tipsFor(d, "strength").filter((t) => t.key === "tempo" || (!first && (t.key.startsWith("add:") || ["push", "pull", "reps"].includes(t.key))));
  const rides = first ? [] : tipsFor(d, "ride").filter((t) => t.key.startsWith("ride_"));
  return { first, machines, strength: general, cardio: rides.length ? rides : [{ key: "ride_easy", title: "Fiets een kwartier in een rustig tempo", why: "Na je krachttraining heb je er het meeste aan, dan zijn je benen nog fris voor de apparaten.", step: "Je moet er hele zinnen bij kunnen praten.", href: "/analyse?deel=cardio" }] };
}

export type RunPlan = { first: SportTip | null; today: SportTip; later: SportTip[]; last: { date: string; text: string } | null; limit: number | null };
/** Eén advies voor de loop van vandaag. De andere tips passen daar vaak niet bij, zoals rustiger en harder, en zijn voor een andere keer. */
export function runPlan(d: CoachData, signals: Signal[] = []): RunPlan {
  const calm = signals.find(rest), first = calm ? calmTip(calm) : tiredTip(d), runs = d.activities.filter((a) => a.category === "run" && a.date <= d.today).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), l = runs[0];
  const all = tipsFor(d, "run").filter((t) => t.key.startsWith("run_")), tips = first ? all.filter((t) => ["run_easier", "run_less"].includes(t.key)) : all.sort((a, b) => Number(a.key === "run_more") - Number(b.key === "run_more"));
  const start: SportTip = { key: "run_start", title: "Begin rustig", why: runs.length ? "Je laatste loop is een tijd geleden." : "Je hebt nog geen loop in Movara staan.", step: "Wissel een kwartier lang één minuut hardlopen af met één minuut wandelen.", href: "/analyse?deel=cardio" };
  const easy: SportTip = { ...start, key: "run_easier", title: "Loop vandaag rustig", why: first?.why ?? "", step: "Loop zo langzaam dat je hele zinnen kunt praten." };
  const pace = l?.distanceM ? `${km(l.distanceM)}, ${clock(l.durationS / (l.distanceM / 1000))} per kilometer` : l ? `${Math.round(l.durationS / 60)} minuten` : "";
  return { first, today: tips[0] ?? (first ? easy : start), later: tips.slice(1), last: l ? { date: l.date, text: `${pace}${l.avgHr ? `, hartslag gemiddeld ${l.avgHr}` : ""}` } : null, limit: zoneShare(runs.slice(0, 5))?.easy ?? null };
}
