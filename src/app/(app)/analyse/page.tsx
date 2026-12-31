import { ChevronRight } from "lucide-react";
import { FitnessTile, RecoveryTile, StrengthTile, WeightTile } from "@/components/analysis";
import { CardioPart, StrengthPart } from "@/components/muscle-attention";
import { RecoveryPart } from "@/components/recovery";
import { Empty, LinkButton, PageHeader } from "@/components/ui";
import { strengthRows } from "@/lib/domain/arm-strength";
import { cardioMinutes, cardioWeeks, fitnessLine, fitnessRuns } from "@/lib/domain/fitness";
import { cardioSources, muscleAttention, muscleSources } from "@/lib/domain/muscle-attention";
import { recoveryView } from "@/lib/domain/recovery-day";
import { progressRows } from "@/lib/domain/verdict";
import { inputNum } from "@/lib/format";
import { getContext } from "@/server/context";
import { coachData, goals } from "@/server/queries";
import { weightSection } from "./weight";

export const metadata = { title: "Analyse" };
const TITLE = { kracht: "Kracht", cardio: "Conditie", gewicht: "Gewicht", herstel: "Herstel" };

/** Word ik beter? Eén scherm met een antwoord per onderdeel; achter elk zit een eigen pagina (`deel`). */
export default async function Analyse({ searchParams }: { searchParams: Promise<{ deel?: string }> }) {
  const ctx = await getContext(), { deel } = await searchParams, d = await coachData(ctx), part = deel === "kracht" || deel === "cardio" || deel === "gewicht" || deel === "herstel" ? deel : null, rest = !part || part === "herstel" ? recoveryView(d) : null;
  const strength = strengthRows(d), runs = fitnessRuns(d.activities, ctx.today), minutes = { now: cardioMinutes(d.activities, ctx.today), weeks: cardioWeeks(d.activities, ctx.today) }, line = fitnessLine(d.activities, ctx.today), aim = part && part !== "cardio" ? null : (await goals(ctx.profileId)).outcome.find((g) => g.kind === "vo2max") ?? null;
  if (part) return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/analyse", label: "Analyse" }} title={TITLE[part]} />
      {part === "kracht" ? <StrengthPart data={muscleAttention(d.activities, d.lifts, ctx.today, undefined, d.emphasis).strength} emphasis={d.emphasis} from={muscleSources(d.activities, d.lifts, ctx.today).strength} rows={strength} /> : part === "cardio" ? <CardioPart minutes={minutes} runs={runs} line={line} goal={aim} sources={cardioSources(d.activities, ctx.today)} /> : part === "herstel" ? (rest ? <RecoveryPart view={rest} /> : <Empty title="Nog geen gegevens" text="Koppel Garmin bij Koppelingen. Daarna staan hier je slaap, stress en Body Battery." />) : await weightSection(ctx)}
    </div>
  );
  const rows = progressRows(d), last = d.weights.at(-1);
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Analyse" />
      <div className="space-y-3">{rest && <RecoveryTile view={rest} />}<StrengthTile rows={strength} text={rows.kracht.text} /><FitnessTile minutes={minutes} line={runs.enough ? line : []} target={aim?.target ?? null} text={rows.cardio.text} /><WeightTile last={last} trend={rows.gewicht.enough ? rows.gewicht.text : null} today={ctx.today} initial={inputNum(last?.value)} /></div>
      <div className="mt-3 text-center"><LinkButton href="/coach" variant="ghost">Vraag de coach<ChevronRight /></LinkButton></div>
    </div>
  );
}
