"use client";
import { cn } from "@/lib/cn";
import type { MachineAdvice } from "@/lib/domain/plan";
import { FIGURES, small, type Frame, type Part } from "./machine-figure";
import { Sheet } from "./client";

const COLOR: Record<Part["kind"], string> = { frame: "color-mix(in srgb, var(--fg) 22%, var(--card))", pad: "var(--fg-3)", move: "var(--accent)", body: "var(--fg)" };
/** Heen, even vasthouden en rustiger terug. */
const STEPS = [0, 0.25, 0.5, 0.75, 1, 1, 0.75, 0.5, 0.25, 0, 0], TIMES = "0;0.08;0.16;0.24;0.32;0.44;0.56;0.68;0.8;0.92;1";

function Drawing({ parts, still, moving, box = "16 0 172 160", className }: { parts: Frame; box?: string; /** De beginstand, vaag erachter. */ still?: Frame; moving?: Frame[]; className?: string }) {
  return (
    <svg viewBox={box} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {still && <g opacity={0.2}>{still.map((p, i) => p.d !== parts[i].d && <path key={i} d={p.d} strokeWidth={p.w} style={{ stroke: COLOR[p.kind] }} />)}</g>}
      {parts.map((p, i) => {
        const anim = moving && moving.some((f) => f[i].d !== p.d) && <animate attributeName="d" dur="4s" repeatCount="indefinite" keyTimes={TIMES} values={moving.map((f) => f[i].d).join(";")} />;
        return <g key={i}>{p.kind !== "frame" && <path d={p.d} strokeWidth={p.w + 3} style={{ stroke: "var(--card)" }}>{anim}</path>}<path d={p.d} strokeWidth={p.w} style={{ stroke: COLOR[p.kind] }}>{anim}</path></g>;
      })}
    </svg>
  );
}

/** Klein plaatje van een apparaat met iemand erop. Zonder tekening blijft de plek leeg. */
export function MachineIcon({ slug, className }: { slug: string; className?: string }) {
  if (!FIGURES[slug]) return <span className={className} />;
  const { parts, box } = small(slug);
  return <Drawing parts={parts} box={box} className={className} />;
}
/** De beweging in het groot, met hoe je zit en wat je doet. */
export function MachineMotion({ slug }: { slug: string }) {
  const f = FIGURES[slug];
  if (!f) return null;
  const start = f.draw(0), end = f.draw(1);
  return (
    <>
      <Drawing parts={start} moving={STEPS.map(f.draw)} className="mx-auto w-full max-w-64 motion-reduce:hidden" />
      <Drawing parts={end} still={start} className="mx-auto hidden w-full max-w-64 motion-reduce:block" />
      <p className="mt-3 text-fg-2">{f.sit}</p><p className="mt-2 text-fg-2">{f.go}</p>
    </>
  );
}

/** Eén regel in het rondje. Een tik geeft de uitleg. */
export function MachineRow({ m }: { m: MachineAdvice }) {
  const same = m.move === "same";
  return (
    <Sheet title={m.name} trigger={<button type="button" data-testid="apparaat" className="flex h-[58px] w-full items-center gap-3 px-3 text-left hover:bg-raised"><MachineIcon slug={m.id} className="size-11 shrink-0" /><span className="min-w-0 flex-1 truncate font-medium">{m.name}</span><span className={cn("shrink-0", same ? "text-fg-2" : "font-medium text-accent-text")}>{m.short}</span></button>}>
      <p className="text-lg font-semibold">{m.now}</p><p className="mb-4 mt-1 text-fg-2">{m.why}</p>
      <MachineMotion slug={m.id} />
    </Sheet>
  );
}
/** De apparaten uit een tip, klein naast elkaar. Een tik laat de beweging zien. */
export function TipMachines({ slugs }: { slugs?: string[] }) {
  const known = (slugs ?? []).filter((s) => FIGURES[s]);
  return known.length > 0 && <div className="-ml-1 mt-2 flex flex-wrap gap-x-4">{known.map((s) => <Sheet key={s} title={FIGURES[s].name} trigger={<button type="button" className="flex min-h-11 items-center gap-2 text-sm text-fg-2"><MachineIcon slug={s} className="size-9" />{FIGURES[s].name}</button>}><MachineMotion slug={s} /></Sheet>)}</div>;
}
