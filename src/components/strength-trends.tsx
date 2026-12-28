"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { SAME, type StrengthTrend } from "@/lib/domain/strength-tests";
import { dateShort, dec, pct } from "@/lib/format";
import { ChartCard, Trend } from "./charts";
import { Card } from "./ui";

const change = (c: number | null) => (c === null ? "–" : Math.abs(c) < SAME ? "Gelijk" : pct(c));

/** Per apparaat hoeveel sterker je bent dan ongeveer drie maanden geleden, met het midden als gelijk. Een tik toont het verloop. */
export function StrengthTrends({ items }: { items: StrengthTrend[] }) {
  const [open, setOpen] = useState<string | null>(null), top = Math.max(0.08, ...items.map((t) => Math.abs(t.change ?? 0)));
  return (
    <Card>
      <h2 className="mb-1.5 text-base">Sterker per apparaat <span className="text-sm font-normal text-fg-2">in 3 maanden</span></h2>
      <ul>{items.map((t) => { const on = open === t.id, c = t.change ?? 0, same = Math.abs(c) < SAME; return (
        <li key={t.id}>
          <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : t.id)} className="-mx-2 grid min-h-10 w-[calc(100%+1rem)] grid-cols-[8.25rem_1fr_3.25rem] items-center gap-3 rounded-[10px] px-2 text-left hover:bg-raised">
            <span className="truncate font-medium">{t.name}</span>
            <span aria-hidden className="relative h-2.5 overflow-hidden rounded-[4px] bg-track">{!same && <span className="absolute inset-y-0 rounded-[4px]" style={{ [c > 0 ? "left" : "right"]: "50%", width: `${(Math.abs(c) / top) * 50}%`, background: c > 0 ? "var(--good)" : "var(--enough-low)" }} />}<span className="absolute inset-y-0 left-1/2 w-px bg-fg-3" /></span>
            <span className={cn("figure text-right", same && "text-fg-2")}>{change(t.change)}</span>
          </button>
          {on && <ChartCard className="mb-3 border-0 bg-transparent p-0 pt-2 shadow-none" title={`${dec(t.now, 0)} kg`} sub={`Het meeste dat je één keer kunt${t.stalledWeeks ? `. Je beste was ${dec(t.best.value, 0)} kg op ${dateShort(t.best.date)}` : ""}`} table={{ head: ["Datum", "Kracht"], rows: [...t.points].reverse().map((p) => [dateShort(p.date), `${dec(p.value, 0)} kg`]) }}><Trend data={t.points} unit="kg" height={180} valueLabel="Kracht" /></ChartCard>}
        </li>); })}</ul>
    </Card>
  );
}
