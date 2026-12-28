import { addDays, diffDays, isoWeekday } from "./dates";
import type { CoachData } from "./insights";
import { followed, lastDay, rest, tiredTip, type Signal } from "./sport-tip";
import { workSets } from "./strength";
import type { ActivityRow, MuscleId } from "./types";
import { CARDIO_MIN_S } from "./week-goal";

/**
 * De tip op Home gaat over de dag als geheel: wat er al gedaan is, of wat vandaag goed past. Tips per apparaat staan achter
 * Sportschool en Hardlopen. Nooit een herinnering aan het weekdoel. Hij blijft de hele dag gelijk tot er iets bij komt.
 */
export type DayTip = { key: string; title: string; text: string; href: string };
/** Het blok op Home heeft een vaste hoogte: één regel titel en twee regels tekst, ook op een smalle telefoon. */
export const TITLE_MAX = 30, TEXT_MAX = 74;

/** Een gelukte tip, in algemene woorden. Wat er precies lukte staat in het verslag. */
const WON: Record<string, string> = {
  lighter: "Lichter, en netter afgemaakt", heavier: "Je ging zwaarder", back_up: "Je ging weer zwaarder", second_set: "Je deed een extra set", stuck: "Je pakte het anders aan", reps: "Je wisselde je herhalingen af",
  pull: "Je trok meer dan je duwde", push: "Je duwde meer dan je trok", run_easier: "Je liep een stuk rustiger", run_even: "Je liep mooi gelijkmatig", run_more: "Je ging vaker hardlopen", run_start: "Je ging hardlopen", run_longer: "Je liep verder dan anders", run_harder: "Je liep steviger dan anders",
};
const LEGS: MuscleId[] = ["quads", "hamstrings", "calves"];
const DAYS = ["", "", "twee", "drie", "vier", "vijf", "zes", "zeven"];

type Kind = "strength" | "run" | "ride" | "other";
/** Wat je op een dag deed. Kort infietsen telt niet. */
function done(d: CoachData, date: string): Set<Kind> {
  const acts = d.activities.filter((a) => a.date === date), out = new Set<Kind>(), long = (rows: ActivityRow[]) => rows.reduce((n, a) => n + a.durationS, 0) >= CARDIO_MIN_S;
  if (acts.some((a) => a.category === "strength") || d.lifts.some((l) => l.date === date && workSets(l).length)) out.add("strength");
  for (const k of ["run", "ride"] as const) if (long(acts.filter((a) => a.category === k))) out.add(k);
  if (long(acts.filter((a) => !["strength", "run", "ride"].includes(a.category)))) out.add("other");
  return out;
}

export function dayTip(d: CoachData, signals: Signal[] = []): DayTip {
  const { today } = d, now = done(d, today), before = done(d, addDays(today, -1)), odd = isoWeekday(today) % 2 === 1;
  const tip = (key: string, title: string, text: string, href = "/coach"): DayTip => ({ key, title, text, href }), report = `/verslag?dag=${today}`;
  // Hoeveel dagen op rij, tot en met `from`.
  const row = (from: string) => { let n = 0; while (n < 14 && done(d, addDays(from, -n)).size) n++; return n; };

  if (now.size) {
    const streak = row(today), won = followed(d, today).map((t) => WON[t.key.slice(4)]).find(Boolean);
    const tomorrow = streak >= 3 ? "Je bent al een paar dagen bezig. Morgen rust doet je goed." : now.has("strength") && now.size > 1 ? "Morgen rustig aan of een wandeling is een mooie afwisseling." : now.has("strength") ? "Een rustige loop is morgen een goede afwisseling." : now.has("other") && now.size === 1 ? "Wil je morgen iets doen, dan past alles." : "Kracht is morgen een goede afwisseling. Rust mag ook.";
    if (won) return tip("won", won, `Dat was een tip van Movara. ${streak >= 3 ? "Morgen rust doet je goed." : "In je verslag lees je meer."}`, report);
    if (now.has("strength") && now.size > 1) return tip("done", "Kracht en cardio zitten erop", tomorrow, report);
    if (now.has("strength")) return tip("done", odd ? "Mooi, kracht zit erop" : "Je krachttraining is binnen", tomorrow, report);
    if (now.has("run")) return tip("done", odd ? "Mooi, je loop zit erop" : "Je loop is binnen", tomorrow, report);
    if (now.has("ride")) return tip("done", odd ? "Mooi, je rit zit erop" : "Je rit is binnen", tomorrow, report);
    return tip("done", "Lekker bewogen vandaag", tomorrow, report);
  }

  const streak = row(addDays(today, -1));
  if (signals.some(rest)) return tip("calm", "Vandaag past rustig aan", "Je deed de laatste tijd meer dan je gewend bent. Rust helpt nu het meest.");
  if (streak >= 3) return tip("rest", "Rust is vandaag ook training", `Je was ${DAYS[streak] ?? "veel"} dagen op rij bezig. Je wordt sterker als je rust.`);
  if (tiredTip(d)) return tip("tired", "Houd het vandaag licht", "Je sliep kort. Een wandeling of een rustige loop is genoeg.");
  if (before.has("strength")) {
    const legs = d.lifts.filter((l) => l.date === addDays(today, -1) && l.primary.some((m) => LEGS.includes(m))).reduce((n, l) => n + workSets(l).length, 0) >= 3;
    if (before.size > 1) return tip("easy", "Een rustige dag past goed", "Gisteren deed je kracht en cardio. Een wandeling kan, rust mag ook.");
    return tip("run", "Beter lopen dan kracht vandaag", legs ? "Je benen kregen gisteren veel werk. Houd de loop dus rustig." : "Je spieren herstellen nog van gisteren. Rustig lopen kan prima.");
  }
  if (before.has("run")) return tip("strength", "Beter kracht dan lopen vandaag", "Je liep gisteren al. Zo krijgen je benen even ander werk.");
  if (before.has("ride")) return tip("strength", "Kracht past vandaag goed", "Je fietste gisteren al, dus kracht is een fijne afwisseling.");

  const last = lastDay(d), since = (k: Kind[]) => { for (let n = 1; n <= 42; n++) { const x = done(d, addDays(today, -n)); if (k.some((y) => x.has(y))) return n; } return 99; };
  if (!last) return tip("none", "Nog geen tip voor vandaag", "Staan er trainingen in, dan lees je hier wat er die dag goed past.", "/activiteiten");
  if (diffDays(today, last) >= 8) return tip("restart", "Begin rustig als je weer gaat", "Je laatste training is even geleden. Een kort rondje is een prima begin.");
  const strength = since(["strength"]), cardio = since(["run", "ride"]);
  return strength >= cardio
    ? tip("strength", odd ? "Een goede dag voor kracht" : "Kracht past vandaag goed", "Je spieren zijn uitgerust. Dan haal je het meeste uit je sets.")
    : tip("run", odd ? "Een goede dag voor een loop" : "Lopen past vandaag goed", "Lopen of fietsen is langer geleden dan kracht. Houd het rustig.");
}
