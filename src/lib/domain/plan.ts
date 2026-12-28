import { addDays, diffDays } from "./dates";
import { clock, dateShort, kg, km } from "@/lib/format";
import { zoneShare } from "./fitness";
import type { CoachData } from "./insights";
import { BLOCKS, calmTip, fit, heavier, judge, rest, tiredTip, tipsFor, type Signal, type SportTip } from "./sport-tip";
import { workSets } from "./strength";
import type { LiftSession } from "./types";

export type Move = "lighter" | "heavier" | "approach" | "more_sets" | "fewer_sets" | "same";
export const MOVE_LABEL: Record<Move, string> = { lighter: "Lichter", heavier: "Zwaarder", approach: "Anders", more_sets: "Extra set", fewer_sets: "Set minder", same: "Zo laten" };
/** `now` is wat je vandaag doet, `why` waarom. */
export type MachineAdvice = { id: string; name: string; move: Move; now: string; why: string };
/** `first` gaat over rust nemen en staat boven alles. */
/** Een ronde is één keer langs alle apparaten, één set per apparaat. */
export type Rounds = { n: 1 | 2 | 3; why: string };
export type GymPlan = { first: SportTip | null; rounds: Rounds | null; machines: MachineAdvice[]; strength: SportTip[]; cardio: SportTip[] };

const CARDIO = "/analyse?deel=cardio";
/** De volgorde van het rondje langs de apparaten. Wat hier niet in staat, komt daarna. */
const ROUND = ["chest-press-machine", "leg-extension", "commit-seated-row", "leg-press", "commit-abdominal-crunch", "lat-pulldown", "seated-leg-curl", "commit-back-extension"];
const place = (id: string) => (ROUND.indexOf(id) + 1 || ROUND.length + 1);
const times = (n: number) => `${n} ${n === 1 ? "set" : "sets"}`;
/** Zakken je herhalingen binnen drie of meer sets ver weg, dan voegt de laatste set weinig toe. */
function dropsOff(l: LiftSession | undefined) {
  const s = l ? workSets(l) : [], first = s[0], last = s.at(-1);
  return s.length >= 3 && first.weightKg === last!.weightKg && last!.reps <= first.reps * 0.6 ? { sets: s.length, first: first.reps, last: last!.reps } : null;
}

/** Hoeveel rondes je per training deed, de laatste eerst. Alleen trainingen waarin je echt het rondje deed. */
function roundsDone(d: CoachData): { date: string; n: number }[] {
  const by = new Map<string, Map<string, number>>();
  for (const l of d.lifts) if (ROUND.includes(l.exerciseSlug) && l.date <= d.today) { const m = by.get(l.date) ?? by.set(l.date, new Map()).get(l.date)!; m.set(l.exerciseSlug, (m.get(l.exerciseSlug) ?? 0) + workSets(l).length); }
  return [...by].filter(([, m]) => m.size >= 5).map(([date, m]) => { const s = [...m.values()].sort((a, b) => a - b); return { date, n: s[(s.length - 1) >> 1] }; }).sort((a, b) => b.date.localeCompare(a.date));
}
const laps = (n: number) => `${n} ${n === 1 ? "ronde" : "rondes"}`;
/**
 * Twee rondes is de standaard: twee keer per week geeft dat de vier sets per spiergroep die Movara genoeg noemt. Eén bij slecht
 * herstel, vlak na een vorige keer of na een lange pauze. Drie pas als twee al een paar weken goed gaat, nooit om iets in te halen.
 */
export function rounds(d: CoachData, tired: boolean): Rounds | null {
  const all = roundsDone(d), last = all[0];
  if (!last) return null;
  const today = last.date === d.today, ago = diffDays(d.today, last.date), recent = all.slice(0, 4);
  if (!today) {
    if (tired) return { n: 1, why: "Je herstel vraagt vandaag om een lichte training." };
    if (ago === 1) return { n: 1, why: "Je trainde gisteren ook al kracht. Een dag wachten mag ook." };
    if (ago >= 21) return { n: 1, why: `Je laatste krachttraining is ${Math.floor(ago / 7)} weken geleden. Begin rustig en bouw daarna weer op.` };
  }
  const next = today ? `Vandaag deed je al ${laps(last.n)}, dus dit is voor de volgende keer.` : null;
  if (recent.length === 4 && recent.every((r) => r.n >= 2) && diffDays(last.date, recent[3].date) >= 14 && recent[3].date > addDays(d.today, -42)) return { n: 3, why: next ?? `Je doet al een paar weken ${last.n > 2 ? "twee of drie" : "twee"} rondes. Lukt de derde niet helemaal, dan is dat prima.` };
  const usual = recent.filter((r) => r.n < 2).length > recent.length / 2;
  return { n: 2, why: [next, usual ? "Je deed de laatste tijd meestal 1 ronde. Een tweede geeft je spieren meer om van te groeien." : !next && "Twee keer per week twee rondes is genoeg voor elke spiergroep."].filter(Boolean).join(" ") };
}

/** Wat je in de sportschool per apparaat doet, in de volgorde van het rondje, met daarna wat voor de hele training geldt. */
export function gymPlan(d: CoachData, signals: Signal[] = []): GymPlan {
  const j = judge(d), calm = signals.find(rest), first = calm ? calmTip(calm) : tiredTip(d), lap = rounds(d, !!first);
  // Van het rondje ook wat je een paar weken oversloeg.
  const skipped = [...j.by.values()].filter((h) => ROUND.includes(h[0].slug) && !j.all.includes(h));
  const machines = [...j.all, ...skipped].map((h): MachineAdvice => {
    const t = h.at(-1)!, as = (move: Move, now: string, why: string) => ({ id: t.slug, name: t.name[0].toUpperCase() + t.name.slice(1), move, now, why }), usual = lap && ROUND.includes(t.slug) ? `${t.reps} herhalingen met ${kg(t.weight)}` : `${times(t.sets)} van ${t.reps} met ${kg(t.weight)}`;
    const heavy = j.heavy.find((x) => x.slug === t.slug), light = j.light.find((x) => x.slug === t.slug), back = j.back.find((x) => x.t.slug === t.slug), stuck = j.stuck.find((x) => x.slug === t.slug), weak = j.weak.find((x) => x.slug === t.slug);
    if (skipped.includes(h)) return as("same", usual, `Dit deed je al ${Math.floor(diffDays(d.today, t.date) / 7)} weken niet. Begin gerust iets lichter.`);
    if (heavy) return as("lighter", `${kg(heavy.next)} in plaats van ${kg(t.weight)}`, `Vorige keer haalde je ${t.reps} herhalingen, op je andere apparaten ongeveer ${heavy.goal}.`);
    // Slecht hersteld: niets zwaarder of meer.
    if (first) return as("same", usual, "Vandaag liever niet zwaarder of meer.");
    if (light) return as("heavier", `${kg(heavier(t))} in plaats van ${kg(t.weight)}`, `Je haalde ${light.times} keer op rij al je herhalingen.`);
    if (back) return as("heavier", `${kg(fit((back.b.weight + t.weight) / 2, t))} in plaats van ${kg(t.weight)}`, `Op ${dateShort(back.b.date)} deed je ${back.b.reps} keer ${kg(back.b.weight)}. Had je een reden om te verlagen, laat het dan zo.`);
    // Met rondes volgt het aantal sets daaruit. Alleen een afwijking is dan nog een advies.
    if (weak && lap && ROUND.includes(t.slug)) return as("same", usual, `Je krachtmeting ging van ${kg(weak.from!.value)} naar ${kg(weak.now)}.${lap.n > 1 ? " Sla dit apparaat in de tweede ronde dus niet over." : ""}`);
    if (weak) return as("more_sets", `2 sets van ${t.reps} met ${kg(t.weight)}`, `Je krachtmeting ging van ${kg(weak.from!.value)} naar ${kg(weak.now)}.`);
    const drop = dropsOff(j.recent.filter((l) => l.exerciseSlug === t.slug).sort((a, b) => a.date.localeCompare(b.date)).at(-1));
    if (drop && lap && ROUND.includes(t.slug)) { if (drop.sets - 1 < lap.n) return as("fewer_sets", `${laps(lap.n - 1)} met ${kg(t.weight)}`, `Je zakte van ${drop.first} naar ${drop.last} herhalingen. Sla dit apparaat in de laatste ronde over.`); }
    else if (drop) return as("fewer_sets", `${times(drop.sets - 1)} met ${kg(t.weight)}`, `Je zakte van ${drop.first} naar ${drop.last} herhalingen. Neem ook wat langer rust.`);
    if (stuck) return as("approach", `15 herhalingen met ${kg(fit(t.weight * 0.85, t))}`, `Je kracht staat hier ${stuck.stalledWeeks} weken stil. Doe dit een paar weken en bouw dan weer op.`);
    return as("same", usual, t.reps < t.target ? `Haal eerst ${t.target} herhalingen, dan kan het zwaarder.` : "Haal je dit nog een paar keer, dan kan het zwaarder.");
  }).sort((a, b) => place(a.id) - place(b.id) || a.name.localeCompare(b.name));
  const general = tipsFor(d, "strength").filter((t) => ["tempo", "too_fast", "lean_gain", "fat_gain"].includes(t.key) || (!first && (t.key.startsWith("add:") || ["push", "pull", "reps"].includes(t.key))));
  // Na de kracht, in dezelfde keer: korte blokken voor je conditie. Bij slecht herstel alleen rustig.
  const cardio: SportTip = first
    ? { key: "ride_easy", title: "Fiets een kwartier in een rustig tempo", why: "Doe het na je kracht en laat de blokken vandaag zitten.", step: "Je moet er hele zinnen bij kunnen praten.", href: CARDIO }
    : { key: "ride_blocks", title: "Fiets na je kracht in korte blokken", why: "Dit verbetert je conditie in weinig tijd. Doe het na de apparaten, dan zijn je benen daar nog fris voor.", step: `${BLOCKS} Gaat dat goed, doe er dan de volgende keer acht.`, href: CARDIO };
  return { first, rounds: lap, machines, strength: general, cardio: [cardio] };
}

export type RunPlan = { first: SportTip | null; today: SportTip; later: SportTip[]; last: { date: string; text: string } | null; limit: number | null };
/** Eén advies voor de loop van vandaag. De andere tips passen daar vaak niet bij, zoals rustiger en harder, en zijn voor een andere keer. */
export function runPlan(d: CoachData, signals: Signal[] = []): RunPlan {
  const calm = signals.find(rest), first = calm ? calmTip(calm) : tiredTip(d), runs = d.activities.filter((a) => a.category === "run" && a.date <= d.today).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), l = runs[0];
  const all = tipsFor(d, "run").filter((t) => t.key.startsWith("run_")), limit = zoneShare(runs.slice(0, 5))?.easy ?? null, near = l && diffDays(d.today, l.date) < 42;
  const start: SportTip = { key: "run_start", title: "Begin rustig", why: runs.length ? "Je laatste loop is een tijd geleden." : "Je hebt nog geen loop in Movara staan.", step: "Wissel een kwartier lang één minuut hardlopen af met één minuut wandelen.", href: CARDIO };
  // De loop is de rustige training van de week. De stevige zijn de blokken in de sportschool.
  const easy: SportTip = { key: "run_easier", title: "Loop 30 tot 45 minuten rustig", why: first ? "Je herstel vraagt om een lichte training. Korter mag ook." : all.find((t) => t.key === "run_easier")?.why ?? "Rustig lopen is de basis van een betere conditie. De stevige training doe je op de fiets in de sportschool.", step: limit ? `Blijf onder de ${limit + 1} slagen per minuut. Wandel gerust een stukje als je hartslag te hoog wordt.` : "Loop zo langzaam dat je hele zinnen kunt praten, ook als dat traag voelt.", href: CARDIO };
  const less = all.find((t) => t.key === "run_less"), today = less ?? (near ? easy : start), later = first || less ? [] : all.filter((t) => !["run_easier", "run_start"].includes(t.key));
  const pace = l?.distanceM ? `${km(l.distanceM)}, ${clock(l.durationS / (l.distanceM / 1000))} per kilometer` : l ? `${Math.round(l.durationS / 60)} minuten` : "";
  return { first, today, later, last: l ? { date: l.date, text: `${pace}${l.avgHr ? `, hartslag gemiddeld ${l.avgHr}` : ""}` } : null, limit };
}
