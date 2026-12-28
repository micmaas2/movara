import { addDays, isoWeek, isoWeekday } from "./dates";
import { round } from "./strength";
import type { ActivityRow } from "./types";

export type FoodTip = { key: string; title: string; text: string };
/** Een vaste portie die iemand vaak neemt, met het eiwit daarin. */
export type Portion = { label: string; protein: number };
/** Eén product uit een voorstel, `times` keer genomen. */
export type Pick = { label: string; protein: number; times: number };
/** `share` is het deel van je doel dat binnen is, `part` hoeveel gram nu past. */
export type Need = FoodTip & { left: number; share: number; part: number | null; picks: Pick[]; /** Gram dat naar verwachting nog uit het avondeten komt. */ dinner: number };
export type FoodPlan = { need: Need; moment: FoodTip; week: FoodTip };
type Input = {
  today: string; /** Uur van de dag, 0 tot 24. */ hour: number; protein: number; goal: number; entries: number; portions: Portion[]; /** Gram uit het avondeten dat nog komt, zie `dinnerAhead`. */ dinner?: number;
  days: { date: string; grams: number; goal: number }[]; activities: ActivityRow[];
};

export const DINNER = "Avondeten";
/** Schattingen voor een Nederlandse avondmaaltijd. Het stukje vlees of vis maakt het verschil. */
export const DINNERS = [
  { label: "Weinig", protein: 15, example: "Pasta met tomatensaus, of soep met brood" },
  { label: "Gewoon", protein: 30, example: "Aardappels, groente en een stukje vlees" },
  { label: "Veel", protein: 45, example: "Een flink stuk kip, vis of biefstuk" },
];
/** Tot acht uur 's avonds rekenen we op een gewoon avondeten, zolang het er nog niet staat. */
export const dinnerAhead = (names: string[], hour: number) => (hour < 20 && !names.includes(DINNER) ? DINNERS[1].protein : 0);

const and = (n: string[]) => (n.length > 1 ? `${n.slice(0, -1).join(", ")} en ${n.at(-1)}` : n[0]);
const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
const NAMES: [RegExp, string, string][] = [[/kwark/i, "een bak kwark", "twee bakken kwark"], [/yoghurt/i, "een bak yoghurt", "twee bakken yoghurt"], [/skyr/i, "een bak skyr", "twee bakken skyr"], [/scoop|whey|shake/i, "een scoop whey", "twee scoops whey"], [/^(gekookt )?ei(eren)?$/i, "een ei", "twee eieren"]];
const named = (label: string, n: 1 | 2) => { const k = NAMES.find(([r]) => r.test(label)); return k ? k[n] : n === 1 ? label.toLowerCase() : `twee keer ${label.toLowerCase()}`; };

/** Hooguit drie porties die samen het dichtst bij `grams` komen. Liever weinig producten, en liever iets te veel dan te weinig. */
export function choose(portions: Portion[], grams: number): Pick[] {
  const p = portions.filter((x) => x.protein >= 5).slice(0, 8);
  let best: { cost: number; pick: number[] } | null = null;
  const walk = (from: number, pick: number[], sum: number) => {
    if (pick.length) { const gap = sum - grams, cost = (gap < 0 ? -gap * 1.5 : gap) + pick.length * 2 + (pick.length - new Set(pick).size) * 2; if (!best || cost < best.cost) best = { cost, pick }; }
    if (pick.length < 3) for (let i = from; i < p.length; i++) if (pick.filter((x) => x === i).length < 2) walk(i, [...pick, i], sum + p[i].protein);
  };
  walk(0, [], 0);
  const pick = (best as { pick: number[] } | null)?.pick ?? [];
  return [...new Set(pick)].map((i) => ({ ...p[i], times: pick.filter((x) => x === i).length }));
}
const inWords = (picks: Pick[]) => (picks.length ? and(picks.map((x) => named(x.label, x.times > 1 ? 2 : 1))) : null);
export const combine = (portions: Portion[], grams: number) => inWords(choose(portions, grams));

/** Ongeveer 20 tot 40 gram per keer, verspreid over de dag (Voedingscentrum). Het totaal van de dag telt het zwaarst. */
const MEAL = 40;
function need({ protein, goal, hour, entries, portions, dinner: ahead = 0 }: Input): Need {
  const left = Math.max(0, Math.round(goal - protein)), dinner = Math.min(left, ahead), rest = left - dinner, base = { left, dinner, share: goal > 0 ? Math.min(1, protein / goal) : 1, part: null, picks: [] };
  if (left < 5) return { ...base, key: "met", title: "Je eiwit voor vandaag is binnen", text: "Meer hoeft niet. Kies de rest van de dag waar je zin in hebt." };
  const title = `Nog ${left} gram eiwit`;
  const supper = { label: DINNER, protein: ahead, times: 1 };
  if (dinner && rest < 5) return { ...base, part: left, picks: [supper], key: "dinner", title, text: "Met een gewoon avondeten ben je er." };
  if (dinner && rest <= 60) { const picks = choose(portions, rest), c = inWords(picks); return { ...base, part: left, picks: [...picks, supper], key: "left", title, text: `Een gewoon avondeten is ongeveer ${ahead} gram. Daarnaast nog ${rest} gram${c ? `, bijvoorbeeld ${c}` : ""}.` }; }
  if (left <= 60) { const picks = choose(portions, left), c = inWords(picks); return { ...base, part: left, picks, key: "left", title, text: c ? `Dat is bijvoorbeeld ${c}.` : "Dat haal je met één of twee eetmomenten waar flink wat eiwit in zit." }; }
  const times = Math.max(1, (hour < 11 ? 4 : hour < 15 ? 3 : hour < 19 ? 2 : 1) - (dinner ? 1 : 0)), part = Math.min(MEAL, Math.round(rest / times / 5) * 5), picks = choose(portions, part), c = inWords(picks), now = { ...base, part, picks }, like = c ? `, bijvoorbeeld ${c}` : "";
  if (hour >= 19) return { ...now, key: "late", title, text: `Dat hoeft vanavond niet allemaal meer. Neem nog ongeveer ${part} gram${like}, en begin morgen wat eerder.` };
  // Zonder invoer weten we niet of er niets gegeten is.
  if (hour >= 13 && entries && protein < goal * 0.2) return { ...now, key: "behind", title, text: `Het grootste deel ligt nog voor je. Neem bij je volgende maaltijd ongeveer ${part} gram${like}, dan hoeft het vanavond niet allemaal tegelijk.` };
  return { ...now, key: "spread", title, text: `Verdeel het over de dag. Neem nu ongeveer ${part} gram${like}.${dinner ? ` Voor je avondeten is al ${ahead} gram gerekend.` : ""}` };
}

function moment({ activities, today, hour }: Input): FoodTip {
  const acts = activities.filter((a) => a.date === today), minutes = (k: ActivityRow["category"][]) => acts.filter((a) => k.includes(a.category)).reduce((n, a) => n + a.durationS, 0) / 60;
  if (acts.some((a) => a.category === "strength")) return { key: "after_strength", title: "Na je krachttraining", text: "Neem in de uren erna een gewone maaltijd met 20 tot 40 gram eiwit. Het hoeft niet meteen." };
  if (minutes(["run", "ride", "walk", "swim"]) >= 60) return { key: "after_long", title: "Na je lange training", text: "Vul aan met brood, rijst of pasta en iets met eiwit. Drink ook wat extra." };
  if (acts.length) return { key: "after_cardio", title: "Na het sporten", text: "Een gewone maaltijd is genoeg. Drink ook wat extra." };
  if (hour >= 20) return { key: "evening", title: "Vanavond", text: "Heb je nog trek, dan is kwark of yoghurt een makkelijke manier om wat eiwit te pakken." };
  return { key: "before", title: "Ga je nog sporten", text: "Neem ongeveer een uur ervoor iets lichts, zoals een banaan. Een grote maaltijd ligt snel zwaar op je maag, vooral bij hardlopen." };
}

/** Algemene tips, elke week een andere. Movara meet dit niet, dus de tekst doet ook niet alsof. Hoeveelheden: Voedingscentrum, Schijf van Vijf 2026. */
const GENERAL: FoodTip[] = [
  { key: "vegetables", title: "Zet groente ook bij je lunch", text: "De richtlijn is 250 gram per dag. Dat lukt makkelijker als het niet allemaal bij het avondeten hoeft." },
  { key: "pulses", title: "Eet eens peulvruchten", text: "Linzen, bonen of kikkererwten geven eiwit en vezels tegelijk. De richtlijn is 250 gram per week." },
  { key: "fish", title: "Zet één keer vis op het menu", text: "Eén portie per week is genoeg, het liefst vette vis zoals zalm, haring of makreel. Je pakt meteen flink wat eiwit mee." },
  { key: "nuts", title: "Neem een handje noten", text: "Ongezouten, ongeveer 30 gram per dag. Lekker door je yoghurt of kwark." },
  { key: "wholegrain", title: "Kies volkoren", text: "Volkorenbrood, havermout en volkorenpasta geven je langer energie en meer vezels." },
  { key: "drink", title: "Drink door de dag heen", text: "Ongeveer 1,8 liter per dag, en iets meer als je sport. Water, thee en koffie tellen allemaal mee." },
];
/** Eén tip voor de week. Eerst wat opvalt in de laatste vier weken, en anders iets algemeens. Vandaag is nog niet af en telt niet mee. */
function week({ days, activities, today }: Input): FoodTip {
  const rows = days.filter((x) => x.date < today && x.date >= addDays(today, -28) && x.grams > 0 && x.goal > 0), share = (n: typeof rows) => mean(n.map((x) => x.grams / x.goal));
  const compare = (low: typeof rows, high: typeof rows) => low.length >= 3 && high.length >= 3 && share(low) < 0.85 && share(high) - share(low) >= 0.15;
  const trained = new Set(activities.map((a) => a.date)), weekend = rows.filter((x) => isoWeekday(x.date) > 5), work = rows.filter((x) => isoWeekday(x.date) <= 5), sport = rows.filter((x) => trained.has(x.date)), free = rows.filter((x) => !trained.has(x.date)), grams = (n: typeof rows) => Math.round(mean(n.map((x) => x.grams)));
  if (compare(weekend, work)) return { key: "weekend", title: "Let in het weekend op je eiwit", text: `Doordeweeks haal je gemiddeld ${grams(work)} gram, in het weekend ${grams(weekend)}. Een eiwitrijk ontbijt op zaterdag en zondag scheelt al veel.` };
  if (compare(free, sport)) return { key: "free_days", title: "Eiwit telt ook als je niet sport", text: `Op sportdagen haal je gemiddeld ${grams(sport)} gram, op andere dagen ${grams(free)}. Je spieren herstellen juist op die dagen.` };
  if (rows.length >= 7 && share(rows) < 0.85) return { key: "fixed", title: "Kies een vast eiwitmoment", text: `Je zit gemiddeld op ${grams(rows)} gram per dag. Elke ochtend of avond hetzelfde nemen, zoals kwark, werkt vaak beter dan erop letten.` };
  return GENERAL[isoWeek(today).week % GENERAL.length];
}

export const foodPlan = (d: Input): FoodPlan => ({ need: need(d), moment: moment(d), week: week(d) });
export const portion = (label: string, per100: number, grams: number): Portion => ({ label, protein: round((per100 * grams) / 100, 1) });
