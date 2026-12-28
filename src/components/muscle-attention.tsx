import Link from "next/link";
import { FitnessGoal, type Aim } from "./fitness-goal";
import { enoughWord, type Attention, type CardioSource, type MuscleSource } from "@/lib/domain/muscle-attention";
import { enoughSets } from "@/lib/domain/strength";
import type { StrengthTrend } from "@/lib/domain/strength-tests";
import { MUSCLE_LABEL, type MuscleId } from "@/lib/domain/types";
import { dateShort, dec, duration } from "@/lib/format";
import type { FitnessPoint } from "@/lib/domain/fitness";
import { ChartCard, Trend } from "./charts";
import { MuscleRows } from "./muscle-rows";
import { StrengthTrends } from "./strength-trends";
import { Card, LinkButton } from "./ui";

export type Tab = "cardio" | "strength";
export const skippedText = (tab: Tab, n: number) => tab === "strength" ? `${n} ${n === 1 ? "krachttraining" : "krachttrainingen"} zonder sets ${n === 1 ? "telt" : "tellen"} niet mee.` : `${n} ${n === 1 ? "activiteit is" : "activiteiten zijn"} niet aan spieren toe te wijzen.`;
/** Cardio kent geen sets. Hoeveel een spier meedoet is een schatting per sport, dus daar horen woorden bij en geen getallen. */
export const amount = (tab: Tab, m: { value: number; level: number }) => tab === "cardio" ? enoughWord(m.level) : !m.value ? "Niets" : `${dec(m.value)} ${dec(m.value) === "1" ? "set" : "sets"}`;

const Nothing = ({ text, href, label }: { text: string; href: string; label: string }) => <div className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-fg-2"><p>{text}</p><LinkButton href={href} className="mt-4">{label}</LinkButton></div>;

type Sources = Record<MuscleId, MuscleSource[]>;
/** Een balk per spier met de sets per week. */
export function SetsPerMuscle({ data, from }: { data: Attention; from: Sources }) {
  const used = data.muscles.filter((m) => m.value), none = data.muscles.filter((m) => !m.value).map((m) => MUSCLE_LABEL[m.id].toLowerCase()), skipped = data.skipped > 0 && skippedText("strength", data.skipped);
  const rows = used.map((m) => ({ id: m.id, name: MUSCLE_LABEL[m.id], level: m.level, value: dec(m.value), enough: enoughSets(m.id), sum: `${dec(m.value * 4)} sets in vier weken, dus ${dec(m.value)} per week. Genoeg is ${enoughSets(m.id)}.`, sources: from[m.id] }));
  return <><h2 className="mb-1.5 text-base">Sets per spier <span className="text-sm font-normal text-fg-2">per week</span></h2><MuscleRows rows={rows} />{(none.length > 0 || skipped) && <p className="mt-2 text-sm text-fg-2">{none.length > 0 && `Niets: ${none.join(", ")}. `}{skipped}</p>}</>;
}
/** Kracht op Analyse: eerst of elke spier genoeg sets krijgt, dan hoe sterk je bent per apparaat. */
export function StrengthPart({ data, trends, from }: { data: Attention; from: Sources; trends: StrengthTrend[] }) {
  const skipped = data.skipped > 0 && skippedText("strength", data.skipped);
  return (
    <div className="space-y-3">
      {data.counted ? <Card><SetsPerMuscle data={data} from={from} /></Card>
        : <Nothing text={`In de laatste vier weken staan er nog geen sets. Die komen binnen via COMMIT.${skipped ? ` ${skipped}` : ""}`} href="/instellingen/integraties" label="COMMIT koppelen" />}
      {trends.length > 0 && <StrengthTrends items={trends} />}
    </div>
  );
}

/** Conditie op Analyse: de lijn van je VO2 max met je doel, en wat je aan cardio deed. */
export function CardioPart({ line, goal, sources }: { line: FitnessPoint[]; goal: Aim | null; sources: CardioSource[] }) {
  const most = Math.max(1, ...sources.map((s) => s.seconds));
  return (
    <div className="space-y-3">
      {line.length > 0 && <ChartCard title="VO2 max" sub="Hoger is fitter" value={dec(line.at(-1)!.value)} table={{ head: ["Datum", "VO2 max"], rows: [...line].reverse().map((p) => [dateShort(p.date), dec(p.value)]) }}><Trend data={line} unit="count" valueLabel="VO2 max" height={180} target={goal ? { value: goal.target, label: "Doel" } : undefined} /><FitnessGoal goal={goal} now={line.at(-1)!.value} /></ChartCard>}
      {sources.length ? <Card><h2 className="mb-1.5 text-base">Cardio <span className="text-sm font-normal text-fg-2">laatste 4 weken</span></h2>
        <ul>{sources.map((s) => <li key={s.id}><Link href={`/activiteiten?dag=${s.last}`} className="-mx-2 grid min-h-10 grid-cols-[6.5rem_1fr_4rem] items-center gap-3 rounded-[10px] px-2 hover:bg-raised"><span className="truncate font-medium">{s.name}</span><span aria-hidden className="h-2.5 overflow-hidden rounded-[4px] bg-track"><span className="block h-full rounded-[4px]" style={{ width: `${(s.seconds / most) * 100}%`, background: `var(--c-${s.category})` }} /></span><span className="figure text-right">{duration(s.seconds)}</span></Link></li>)}</ul></Card>
        : <Nothing text="In de laatste vier weken staat er nog geen cardio." href="/activiteiten/nieuw" label="Activiteit toevoegen" />}
    </div>
  );
}
