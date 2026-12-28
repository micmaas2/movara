import Link from "next/link";
import { FitnessGoal, type Aim } from "./fitness-goal";
import { ENOUGH_MINUTES, enoughWord, type Attention, type CardioSource } from "@/lib/domain/muscle-attention";
import { ENOUGH_SETS } from "@/lib/domain/strength";
import type { StrengthTrend } from "@/lib/domain/strength-tests";
import { MUSCLE_LABEL } from "@/lib/domain/types";
import { cn } from "@/lib/cn";
import { dateShort, dec, duration } from "@/lib/format";
import type { FitnessPoint } from "@/lib/domain/fitness";
import { ChartCard, Trend } from "./charts";
import { EnoughBar, EnoughFigure, EnoughLegend } from "./enough";
import { SportIcon } from "./icons";
import { StrengthTrends } from "./strength-trends";
import { Card, LinkButton } from "./ui";

export type Tab = "cardio" | "strength";
export const skippedText = (tab: Tab, n: number) => tab === "strength" ? `${n} ${n === 1 ? "krachttraining" : "krachttrainingen"} zonder sets ${n === 1 ? "telt" : "tellen"} niet mee.` : `${n} ${n === 1 ? "activiteit is" : "activiteiten zijn"} niet aan spieren toe te wijzen.`;
/** Cardio kent geen sets. Hoeveel een spier meedoet is een schatting per sport, dus daar horen woorden bij en geen getallen. */
export const amount = (tab: Tab, m: { value: number; level: number }) => tab === "cardio" ? enoughWord(m.level) : !m.value ? "Niets" : `${dec(m.value)} ${dec(m.value) === "1" ? "set" : "sets"}`;

const Figure = ({ data, label }: { data: Attention; label: string }) => <><EnoughFigure data={data} className="mx-auto max-w-[20rem]" label={`Aandacht per spiergroep, ${label}`} /><EnoughLegend className="mb-5 mt-3" /></>;
const Nothing = ({ text, href, label }: { text: string; href: string; label: string }) => <div className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-fg-2"><p>{text}</p><LinkButton href={href} className="mt-4">{label}</LinkButton></div>;

function Muscles({ tab, data, title, sub, names }: { tab: Tab; data: Attention; title: string; sub: string; names?: CardioSource[] }) {
  const used = data.muscles.filter((m) => m.value), none = data.muscles.filter((m) => !m.value);
  return (
    <Card>
      <h2 className="leading-snug">{title}</h2><p className="mb-4 text-sm text-fg-2">{sub}</p>
      <ul className="space-y-3">{used.map((m) => <li key={m.id} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-x-3"><span className="font-medium">{MUSCLE_LABEL[m.id]}</span><EnoughBar level={m.level} /><span className={cn("text-right", tab === "cardio" ? "text-fg-2" : "figure")}>{amount(tab, m)}</span>{names && names.length > 1 && <span className="col-span-3 text-2xs text-fg-3">{names.filter((s) => s.muscles.includes(m.id)).map((s, i) => (i ? s.name.toLowerCase() : s.name)).join(", ")}</span>}</li>)}</ul>
      {(none.length > 0 || data.skipped > 0) && <p className="mt-4 text-sm text-fg-2">{none.length > 0 && `Niets: ${none.map((m) => MUSCLE_LABEL[m.id].toLowerCase()).join(", ")}. `}{data.skipped > 0 && skippedText(tab, data.skipped)}</p>}
    </Card>
  );
}

/** Kracht op Analyse: hoe sterk je bent per apparaat, en of elke spier genoeg sets krijgt. */
export function StrengthPart({ data, trends }: { data: Attention; trends: StrengthTrend[] }) {
  return (
    <div className="mx-auto max-w-xl">
      <Figure data={data} label="kracht" />
      {trends.length > 0 && <StrengthTrends items={trends} />}
      {data.counted ? <Muscles tab="strength" data={data} title="Sets per spier" sub={`Gemiddeld per week, laatste vier weken. Vanaf ${ENOUGH_SETS} sets is het genoeg, en een set telt half voor spieren die meehelpen.`} />
        : <Nothing text={`In de laatste vier weken staan er nog geen sets. Die komen binnen via COMMIT.${data.skipped > 0 ? ` ${skippedText("strength", data.skipped)}` : ""}`} href="/instellingen/integraties" label="COMMIT koppelen" />}
    </div>
  );
}

/** Je conditie als één lijn. Zonder VO2 max van een horloge staat hier niets. */
const Fitness = ({ line, goal }: { line: FitnessPoint[]; goal: Aim | null }) => line.length > 0 && <div id="conditie" className="scroll-mt-4"><ChartCard className="mb-4" title="Je conditie" sub="VO2 max, geschat door je horloge. Hoger is fitter" value={dec(line.at(-1)!.value)} table={{ head: ["Datum", "VO2 max"], rows: [...line].reverse().map((p) => [dateShort(p.date), dec(p.value)]) }}><Trend data={line} unit="count" valueLabel="VO2 max" height={180} target={goal ? { value: goal.target, label: "Doel" } : undefined} /><FitnessGoal goal={goal} now={line.at(-1)!.value} /></ChartCard></div>;

/** Cardio op Analyse: eerst je conditie en wat je deed, dan welke spieren daarbij werkten. */
export function CardioPart({ data, sources, minutes, line, goal }: { line: FitnessPoint[]; goal: Aim | null; data: Attention; sources: CardioSource[]; minutes: { now: number; before: number } }) {
  if (!sources.length) return <div className="mx-auto max-w-xl"><Fitness line={line} goal={goal} /><Nothing text="In de laatste vier weken staat er nog geen cardio." href="/activiteiten/nieuw" label="Activiteit toevoegen" /></div>;
  return (
    <div className="mx-auto max-w-xl">
      <Figure data={data} label="cardio" />
      <Fitness line={line} goal={goal} />
      <Card className="mb-4">
        <h2 className="leading-snug">Je cardio</h2><p className="text-sm text-fg-2">Laatste vier weken: {duration(minutes.now * 60)} per week. De vier weken ervoor: {minutes.before ? duration(minutes.before * 60) : "niets"}.</p>
        <ul className="mt-2 divide-y">{sources.map((s) => <li key={s.id}><Link href={`/activiteiten?dag=${s.last}`} className="flex min-h-14 items-center gap-3 py-2"><SportIcon icon={s.icon} category={s.category} /><span className="min-w-0 flex-1"><span className="block font-medium">{s.name}</span><span className="block text-sm text-fg-2">{s.count}×, laatst op {dateShort(s.last)}{!s.muscles.length && ". Niet aan spieren toe te wijzen"}</span></span><span className="figure">{duration(s.seconds)}</span></Link></li>)}</ul>
      </Card>
      {data.counted > 0 && <Muscles tab="cardio" data={{ ...data, skipped: 0 }} title="Welke spieren deden mee" sub={`Geschat uit de sporten hierboven. Genoeg is ongeveer ${ENOUGH_MINUTES} minuten flink meewerken per week.`} names={sources.filter((s) => s.muscles.length)} />}
    </div>
  );
}
