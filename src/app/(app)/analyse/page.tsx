import { ChevronRight, CircleArrowDown, CircleArrowUp, CircleMinus } from "lucide-react";
import Link from "next/link";
import { PartChoice } from "@/components/filters";
import { CardioPart, StrengthPart } from "@/components/muscle-attention";
import { Card, LinkButton, PageHeader } from "@/components/ui";
import { fitnessLine } from "@/lib/domain/fitness";
import { cardioSources, muscleAttention, muscleSources } from "@/lib/domain/muscle-attention";
import { strengthTrends } from "@/lib/domain/strength-tests";
import { cardioMinutes, verdict, type Direction, type VerdictRow } from "@/lib/domain/verdict";
import { getContext } from "@/server/context";
import { coachData, goals } from "@/server/queries";
import { weightSection } from "./weight";

export const metadata = { title: "Analyse" };
const Arrow = ({ d }: { d: Direction }) => d === "up" ? <CircleArrowUp aria-label="Goed" className="size-5 text-good" strokeWidth={1.75} /> : d === "down" ? <CircleArrowDown aria-label="Let op" className="size-5 text-accent-text" strokeWidth={1.75} /> : <CircleMinus aria-hidden className="size-5 text-fg-3" strokeWidth={1.75} />;

export default async function Analyse({ searchParams }: { searchParams: Promise<{ deel?: string; periode?: string }> }) {
  const ctx = await getContext(), q = await searchParams, d = await coachData(ctx), { title, rows } = verdict(d);
  const trends = strengthTrends(d.tests, ctx.today), a = muscleAttention(d.activities, d.lifts, ctx.today), from = muscleSources(d.activities, d.lifts, ctx.today);
  const line = fitnessLine(d.activities, ctx.today);
  const part: VerdictRow["key"] = rows.find((r) => r.key === q.deel)?.key ?? (!trends.length && a.cardio.counted && !a.strength.counted ? "cardio" : "kracht");
  return (
    <>
      <PageHeader title="Analyse" />
      <Card className="mx-auto max-w-xl">
        <h2 className="text-lg leading-snug" data-testid="conclusie">{title}</h2>
        <ul className="mt-2">{rows.map((r) => <li key={r.key}><Link href={`/analyse?deel=${r.key}${r.key === "cardio" && line.length ? "#conditie" : ""}`} className="grid min-h-11 grid-cols-[1.25rem_4rem_1fr_1rem] items-center gap-2.5"><Arrow d={r.direction} /><span className="text-fg-2">{r.label}</span><span>{r.text}</span><ChevronRight aria-hidden className="size-4 text-fg-3" strokeWidth={1.75} /></Link></li>)}</ul>
      </Card>
      <PartChoice value={part} options={rows.map((r) => ({ value: r.key, label: r.label }))} />
      {part === "kracht" ? <StrengthPart data={a.strength} from={from.strength} trends={trends} /> : part === "cardio" ? <CardioPart line={line} goal={(await goals(ctx.profileId)).outcome.find((g) => g.kind === "vo2max") ?? null} data={a.cardio} from={from.cardio} sources={cardioSources(d.activities, ctx.today)} minutes={cardioMinutes(d.activities, ctx.today)} /> : await weightSection(ctx, q.periode)}
      <div className="mt-6 text-center"><LinkButton href="/coach" variant="ghost">Vraag de coach<ChevronRight /></LinkButton></div>
    </>
  );
}
