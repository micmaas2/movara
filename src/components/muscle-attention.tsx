import Link from "next/link";
import { FitnessGoal, type Aim } from "./fitness-goal";
import { ENOUGH_MINUTES, enoughWord, type Attention, type CardioSource, type MuscleSource } from "@/lib/domain/muscle-attention";
import { enoughSets } from "@/lib/domain/strength";
import type { StrengthTrend } from "@/lib/domain/strength-tests";
import { MUSCLE_LABEL, type MuscleId } from "@/lib/domain/types";
import { dateShort, dec, duration } from "@/lib/format";
import type { FitnessPoint } from "@/lib/domain/fitness";
import { ChartCard, Trend } from "./charts";
import { EnoughFigure, EnoughLegend } from "./enough";
import { MuscleRows } from "./muscle-rows";
import { SportIcon } from "./icons";
import { StrengthTrends } from "./strength-trends";
import { Card, LinkButton } from "./ui";

export type Tab = "cardio" | "strength";
export const skippedText = (tab: Tab, n: number) => tab === "strength" ? `${n} ${n === 1 ? "krachttraining" : "krachttrainingen"} zonder sets ${n === 1 ? "telt" : "tellen"} niet mee.` : `${n} ${n === 1 ? "activiteit is" : "activiteiten zijn"} niet aan spieren toe te wijzen.`;
/** Cardio kent geen sets. Hoeveel een spier meedoet is een schatting per sport, dus daar horen woorden bij en geen getallen. */
export const amount = (tab: Tab, m: { value: number; level: number }) => tab === "cardio" ? enoughWord(m.level) : !m.value ? "Niets" : `${dec(m.value)} ${dec(m.value) === "1" ? "set" : "sets"}`;

const Figure = ({ data, label }: { data: Attention; label: string }) => <><EnoughFigure data={data} className="mx-auto max-w-[20rem]" label={`Aandacht per spiergroep, ${label}`} /><EnoughLegend className="mb-5 mt-3" /></>;
const Nothing = ({ text, href, label }: { text: string; href: string; label: string }) => <div className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-fg-2"><p>{text}</p><LinkButton href={href} className="mt-4">{label}</LinkButton></div>;

type Sources = Record<MuscleId, MuscleSource[]>;
/** Hoe de waarde is opgebouwd, voor bovenaan de uitleg achter een balk. */
const sum = (tab: Tab, m: { id: MuscleId; value: number }) => tab === "strength" ? `${dec(m.value * 4)} sets in vier weken, dus ${dec(m.value)} per week. Genoeg is ${enoughSets(m.id)}.` : `Omgerekend ongeveer ${Math.max(1, Math.round(m.value / 60))} van de ${ENOUGH_MINUTES} minuten per week, gemiddeld over vier weken.`;
function Muscles({ tab, data, title, sub, from, names }: { tab: Tab; data: Attention; title: string; sub: string; from: Sources; names?: CardioSource[] }) {
  const used = data.muscles.filter((m) => m.value), none = data.muscles.filter((m) => !m.value);
  const rows = used.map((m) => ({ id: m.id, name: MUSCLE_LABEL[m.id], level: m.level, text: amount(tab, m), sum: sum(tab, m), sources: from[m.id], under: names && names.length > 1 ? names.filter((s) => s.muscles.includes(m.id)).map((s, i) => (i ? s.name.toLowerCase() : s.name)).join(", ") : undefined }));
  return (
    <Card className="mb-4">
      <h2 className="leading-snug">{title}</h2><p className="mb-3 text-sm text-fg-2">{sub}</p>
      <MuscleRows rows={rows} words={tab === "cardio"} />
      {(none.length > 0 || data.skipped > 0) && <p className="mt-3 text-sm text-fg-2">{none.length > 0 && `Niets: ${none.map((m) => MUSCLE_LABEL[m.id].toLowerCase()).join(", ")}. `}{data.skipped > 0 && skippedText(tab, data.skipped)}</p>}
    </Card>
  );
}

/** Kracht op Analyse: eerst of elke spier genoeg sets krijgt, dan hoe sterk je bent per apparaat. */
export function StrengthPart({ data, trends, from }: { data: Attention; from: Sources; trends: StrengthTrend[] }) {
  return (
    <div className="mx-auto max-w-xl">
      <Figure data={data} label="kracht" />
      {data.counted ? <Muscles tab="strength" data={data} from={from} title="Sets per spier" sub="Gemiddeld per week, laatste vier weken. Tik op een balk om te zien waar hij vandaan komt." />
        : <Nothing text={`In de laatste vier weken staan er nog geen sets. Die komen binnen via COMMIT.${data.skipped > 0 ? ` ${skippedText("strength", data.skipped)}` : ""}`} href="/instellingen/integraties" label="COMMIT koppelen" />}
      {trends.length > 0 && <div className="mt-4"><StrengthTrends items={trends} /></div>}
    </div>
  );
}

/** Je conditie als één lijn. Zonder VO2 max van een horloge staat hier niets. */
const Fitness = ({ line, goal }: { line: FitnessPoint[]; goal: Aim | null }) => line.length > 0 && <div id="conditie" className="scroll-mt-4"><ChartCard className="mb-4" title="Je conditie" sub="VO2 max, geschat door je horloge. Hoger is fitter" value={dec(line.at(-1)!.value)} table={{ head: ["Datum", "VO2 max"], rows: [...line].reverse().map((p) => [dateShort(p.date), dec(p.value)]) }}><Trend data={line} unit="count" valueLabel="VO2 max" height={180} target={goal ? { value: goal.target, label: "Doel" } : undefined} /><FitnessGoal goal={goal} now={line.at(-1)!.value} /></ChartCard></div>;

/** Cardio op Analyse: eerst je conditie en wat je deed, dan welke spieren daarbij werkten. */
export function CardioPart({ data, sources, minutes, line, goal, from }: { from: Sources; line: FitnessPoint[]; goal: Aim | null; data: Attention; sources: CardioSource[]; minutes: { now: number; before: number } }) {
  if (!sources.length) return <div className="mx-auto max-w-xl"><Fitness line={line} goal={goal} /><Nothing text="In de laatste vier weken staat er nog geen cardio." href="/activiteiten/nieuw" label="Activiteit toevoegen" /></div>;
  return (
    <div className="mx-auto max-w-xl">
      <Figure data={data} label="cardio" />
      <Fitness line={line} goal={goal} />
      <Card className="mb-4">
        <h2 className="leading-snug">Je cardio</h2><p className="text-sm text-fg-2">Laatste vier weken: {duration(minutes.now * 60)} per week. De vier weken ervoor: {minutes.before ? duration(minutes.before * 60) : "niets"}.</p>
        <ul className="mt-2 divide-y">{sources.map((s) => <li key={s.id}><Link href={`/activiteiten?dag=${s.last}`} className="flex min-h-14 items-center gap-3 py-2"><SportIcon icon={s.icon} category={s.category} /><span className="min-w-0 flex-1"><span className="block font-medium">{s.name}</span><span className="block text-sm text-fg-2">{s.count}×, laatst op {dateShort(s.last)}{!s.muscles.length && ". Niet aan spieren toe te wijzen"}</span></span><span className="figure">{duration(s.seconds)}</span></Link></li>)}</ul>
      </Card>
      {data.counted > 0 && <Muscles tab="cardio" data={{ ...data, skipped: 0 }} from={from} title="Welke spieren deden mee" sub="Geschat uit de sporten hierboven. Tik op een balk om te zien waar hij vandaan komt." names={sources.filter((s) => s.muscles.length)} />}
    </div>
  );
}
