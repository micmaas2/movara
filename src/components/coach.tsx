import { ChevronRight, Target } from "lucide-react";
import Link from "next/link";
import type { Choice, Column, Track } from "@/lib/domain/focus";
import { cn } from "@/lib/cn";
import { dec } from "@/lib/format";
import { Spark } from "./analysis";
import { StartFocus } from "./coach-client";
import { Card } from "./ui";

/** Iets om aan te werken: waar je nu staat, met een balk of een lijn. */
export const ChoiceCard = ({ c, best }: { c: Choice; best: boolean }) => (
  <StartFocus metric={c.metric}>
    <span className="flex items-center gap-2"><span className="font-semibold">{c.title}</span>{best && <span className="rounded-md bg-accent-soft px-2 py-0.5 text-2xs font-medium text-accent-text">Aangeraden</span>}<ChevronRight aria-hidden className="ml-auto size-5 text-fg-3" strokeWidth={1.75} /></span>
    <span className="block leading-tight"><span className="figure mr-1 text-3xl">{dec(c.value)}</span> <span className="text-sm text-fg-2">{c.sub}</span></span>
    {c.level !== undefined && <span aria-hidden className="mt-3 block h-2.5 overflow-hidden rounded-[4px] bg-track"><span className="block h-full rounded-[4px] bg-accent" style={{ width: `${c.level * 100}%` }} /></span>}
    {c.line && c.line.length > 1 && <Spark line={c.line} target={c.metric === "vo2max" ? c.target : null} />}
  </StartFocus>
);

const HIGH = 120;
/** Een kolom per week of nacht, met een stippellijn op het doel. De eerste keer is grijs als het de beginstand is. */
export function Columns({ items, target, label, start }: { items: Column[]; target: number; label: string; start?: boolean }) {
  const top = Math.max(target, ...items.map((c) => c.value ?? 0)), h = (n: number) => (n / top) * HIGH;
  return (
    <div role="img" aria-label={`${label}. ${items.map((c) => `${c.label} ${c.value === null ? "nog niet" : dec(c.value)}`).join(", ")}`} className="pt-1">
      <p className="mb-3 flex items-center gap-2 text-2xs text-fg-2"><span className="w-6 border-t border-dashed border-fg-2" />{label}</p>
      <div className="relative flex gap-3" style={{ height: HIGH }}>
        <div className="absolute inset-x-0 z-10 border-t border-dashed border-fg-2" style={{ bottom: h(target) }} />
        {items.map((c, i) => <div key={c.label + i} className="relative flex-1">{c.value === null ? <span className="absolute inset-x-0 bottom-0 rounded-[6px] border border-dashed border-line-strong" style={{ height: h(target) }} />
          : <span className={cn("absolute inset-x-0 bottom-0 rounded-[6px]", start && i === 0 ? "bg-enough-none" : c.value >= target ? "bg-good" : "bg-enough-low")} style={{ height: Math.max(3, h(c.value)) }} />}</div>)}
      </div>
      <div className="mt-1.5 flex gap-3">{items.map((c, i) => <div key={c.label + i} className="flex-1 text-center leading-tight"><span className="figure block">{c.value === null ? "–" : dec(c.value)}</span><span className="block text-2xs text-fg-2">{c.label}</span></div>)}</div>
    </div>
  );
}

/** Waar je drie weken aan werkt: hoe het gaat en wat je ervoor doet. */
export const FollowCard = ({ t }: { t: Track }) => (
  <Card data-testid="focus">
    <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="text-lg">{t.title}</h2><span className="shrink-0 text-sm text-fg-2">nog {t.left} {t.left === 1 ? "dag" : "dagen"}</span></div>
    {t.columns ? <Columns items={t.columns} target={t.target} label={t.targetLabel} start /> : t.line && <><p className="text-fg-2">{t.status}</p>{t.line.length > 1 && <Spark line={t.line} target={t.target} label={t.targetLabel} />}</>}
    <Link href={t.href} className="-mx-2 -mb-2 mt-3 flex items-center gap-3 rounded-b-lg border-t px-2 pb-2 pt-3 hover:bg-raised"><span className="min-w-0 flex-1"><span className="block font-semibold">{t.step}</span><span className="block text-sm text-fg-2">{t.hint}</span></span><ChevronRight aria-hidden className="size-5 shrink-0 text-fg-3" strokeWidth={1.75} /></Link>
  </Card>
);

/** Eén regel op de pagina's Gym en Hardlopen. */
export const FocusLine = ({ t }: { t: Track }) => (
  <Link href="/coach" data-testid="focusregel" className="flex min-h-12 items-center gap-3 rounded-2xl border bg-card px-4 py-2 hover:bg-raised"><Target aria-hidden className="size-5 shrink-0 text-accent-text" strokeWidth={1.75} /><span className="min-w-0 flex-1"><span className="font-semibold">{t.title}</span> <span className="text-sm text-fg-2">{t.status}</span></span><ChevronRight aria-hidden className="size-4 shrink-0 text-fg-3" /></Link>
);
