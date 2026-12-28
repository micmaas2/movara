import { Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { BLOCK_COLOR, planLength, type BlockKind, type Segment } from "@/lib/domain/blocks";
import { Sheet } from "./client";

/** Dezelfde kleuren als de timer, een tikje naar de tekstkleur zodat ze ook op donker goed te zien zijn. */
const tint = (k: BlockKind) => `color-mix(in srgb, ${BLOCK_COLOR[k]} 85%, var(--fg))`;
const HEIGHT: Record<BlockKind, number> = { hard: 100, easy: 34, warm: 34, cool: 24 };

/** Een training als tijdlijn: hoe breder hoe langer, hoe hoger hoe zwaarder. `t` is waar je bent; wat nog moet komen is dan lichter. */
export function Timeline({ plan, label, legend, t }: { plan: Segment[]; label: string; legend: { kind: BlockKind; text: string }[]; t?: number }) {
  const end = planLength(plan), first = plan.length > 1 && plan[0].kind === "warm" ? plan[0].to : null;
  return (
    <figure>
      <div role="img" aria-label={label} className="flex h-28 items-end gap-0.5 border-b border-line-strong">{plan.map((s) => { const done = t === undefined ? 1 : Math.max(0, Math.min(1, (t - s.from) / (s.to - s.from))); return (
        <span key={s.from} className="relative min-w-0 basis-0 overflow-hidden rounded-t-[4px]" style={{ flexGrow: s.to - s.from, height: `${HEIGHT[s.kind]}%`, background: `color-mix(in srgb, ${tint(s.kind)} ${t === undefined ? 100 : 30}%, var(--card))` }}>{t !== undefined && <span className="absolute inset-y-0 left-0" style={{ width: `${done * 100}%`, background: tint(s.kind) }} />}</span>); })}</div>
      <div aria-hidden className="relative mt-1 flex h-4 justify-between text-2xs tabular-nums text-fg-3"><span>0</span>{first && <span className="absolute -translate-x-1/2" style={{ left: `${(first / end) * 100}%` }}>{first / 60}</span>}<span>{end / 60} min</span></div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">{legend.map((l) => <li key={l.kind} className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: tint(l.kind) }} />{l.text}</li>)}</ul>
    </figure>
  );
}
/** Kerngetallen naast elkaar, elk met een icoon. */
export function Facts({ items }: { items: { icon: LucideIcon; value: string; label: string }[] }) {
  return <dl className="flex divide-x border-t pt-3 text-center">{items.map(({ icon: I, value, label }) => <div key={label} className="flex min-w-0 flex-1 flex-col items-center px-1"><I aria-hidden className="mb-1 size-[18px] text-fg-3" strokeWidth={1.75} /><dt className="order-last text-2xs text-fg-2">{label}</dt><dd className="figure whitespace-nowrap text-base leading-tight">{value}</dd></div>)}</dl>;
}
/** Uitleg achter een tik. */
export const Explain = ({ title, children }: { title: string; children: ReactNode }) => <Sheet title={title} trigger={<button type="button" aria-label={`Uitleg: ${title}`} className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-lg text-fg-3 hover:bg-raised hover:text-fg"><Info className="size-[18px]" strokeWidth={1.75} /></button>}><div className="space-y-3">{children}</div></Sheet>;
