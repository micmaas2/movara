import { monthLong } from "@/lib/format";
import { moments } from "./activity-stats";
import { addDays, diffDays, isoWeekday } from "./dates";
import { trusted } from "./fitness";
import type { CoachData } from "./insights";
import { cleanName } from "./loose-sets";
import { asOf } from "./sport-tip";

/**
 * Een bijzonder feitje bij het verslag. De drempels zijn hoog: meestal is er niets, en dan staat er ook niets. Het gaat over
 * wat er gebeurde, nooit over wat nog moet.
 */
export type Fact = { key: "count" | "strength" | "run" | "back" | "weekday"; text: string };

const HALF_YEAR = 182, QUIET = 60;
const DAYS = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
const span = (days: number) => (days >= 360 ? "een jaar" : days < 210 ? "een half jaar" : `${Math.floor(days / 30.44)} maanden`);

function candidates(all: CoachData, date: string): Fact[] {
  const d = asOf(all, date), sport = moments(d.activities), today = sport.filter((m) => m.date === date), before = sport.filter((m) => m.date < date), out: Fact[] = [];
  if (!today.length || !before.length) return out;
  const dates = [...new Set(before.map((m) => m.date))].sort(), first = dates[0], last = dates.at(-1)!, recent = dates.filter((x) => diffDays(date, x) <= HALF_YEAR), known = diffDays(date, first) >= HALF_YEAR;

  // Een rond aantal, per vijftig.
  const gym = (m: (typeof sport)[number]) => m.place === "gym" || m.place === "gymCardio", was = before.filter(gym).length, now = was + today.filter(gym).length, round = Math.floor(now / 50) * 50, start = before.find(gym)?.date ?? date;
  if (round > was) out.push({ key: "count", text: `Je ${round}e keer in de gym sinds ${diffDays(date, start) < 330 ? monthLong(start).split(" ")[0] : monthLong(start)}` });

  // Een krachtmeting die duidelijk boven alle eerdere uitkomt. Setgewichten zeggen dat niet, want EGYM wisselt van methode.
  const tests = d.tests.filter((t) => t.date === date).flatMap((t) => { const old = d.tests.filter((x) => x.exerciseId === t.exerciseId && x.date < date), max = Math.max(0, ...old.map((x) => x.kg)); return old.length >= 4 && old.some((x) => diffDays(date, x.date) >= HALF_YEAR) && t.kg >= max * 1.05 ? [{ name: t.exerciseName, gain: t.kg / max }] : []; }).sort((a, b) => b.gain - a.gain);
  if (tests[0]) out.push({ key: "strength", text: `Nog nooit zo sterk op de ${cleanName(tests[0].name).toLowerCase()}` });

  // Alleen naast genoeg echte lopen. Zonder betrouwbare gps telt de afstand niet, de tijd wel.
  const runs = trusted(d.activities).filter((a) => a.category === "run" && a.durationS >= 900 && diffDays(date, a.date) <= HALF_YEAR), mine = runs.filter((a) => a.date === date), old = runs.filter((a) => a.date < date);
  if (known && mine.length && old.length >= 4) {
    const top = (x: typeof runs, k: "distanceM" | "durationS") => Math.max(0, ...x.map((a) => a[k] ?? 0));
    if (top(old, "distanceM") && top(mine, "distanceM") >= top(old, "distanceM") * 1.1) out.push({ key: "run", text: "Je verste loop in een half jaar" });
    else if (top(mine, "durationS") >= top(old, "durationS") * 1.1) out.push({ key: "run", text: "Je langste loop in een half jaar" });
  }

  const pause = diffDays(date, last);
  if (pause >= 28 && dates.length >= 10) out.push({ key: "back", text: `Weer terug na ${Math.floor(pause / 7)} weken` });

  // Een dag van de week waarop je nooit gaat, terwijl je verder wel regelmatig ging.
  const same = dates.filter((x) => isoWeekday(x) === isoWeekday(date)), since = same.length ? diffDays(date, same.at(-1)!) : diffDays(date, first);
  if (known && recent.length >= 26 && since > HALF_YEAR) out.push({ key: "weekday", text: `Voor het eerst in ${span(since)} op een ${DAYS[isoWeekday(date) - 1]}` });
  return out;
}

/** Hooguit één feitje, en dezelfde soort niet twee keer binnen twee maanden. */
export function specialFact(d: CoachData, date: string): Fact | null {
  const found = candidates(d, date);
  if (!found.length) return null;
  const earlier = [...new Set(d.activities.map((a) => a.date))].filter((x) => x < date && x >= addDays(date, -QUIET)), used = new Set(earlier.flatMap((x) => candidates(d, x).slice(0, 1).map((f) => f.key)));
  return found.find((f) => f.key === "count" || !used.has(f.key)) ?? null;
}
