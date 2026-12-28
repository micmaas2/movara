"use client";
import { FIGURES, type Frame, type Part } from "./machine-figure";
import { Sheet } from "./client";

const COLOR: Record<Part["kind"], string> = { frame: "color-mix(in srgb, var(--fg) 22%, var(--card))", pad: "var(--fg-3)", move: "var(--accent)", body: "var(--fg)" };
/** Heen, even vasthouden en rustiger terug. */
const STEPS = [0, 0.25, 0.5, 0.75, 1, 1, 0.75, 0.5, 0.25, 0, 0], TIMES = "0;0.08;0.16;0.24;0.32;0.44;0.56;0.68;0.8;0.92;1";

function Drawing({ parts, still, moving, className }: { parts: Frame; /** De beginstand, vaag erachter. */ still?: Frame; moving?: Frame[]; className?: string }) {
  return (
    <svg viewBox="16 0 172 160" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {still && <g opacity={0.2}>{still.map((p, i) => p.d !== parts[i].d && <path key={i} d={p.d} strokeWidth={p.w} style={{ stroke: COLOR[p.kind] }} />)}</g>}
      {parts.map((p, i) => {
        const anim = moving && moving.some((f) => f[i].d !== p.d) && <animate attributeName="d" dur="4s" repeatCount="indefinite" keyTimes={TIMES} values={moving.map((f) => f[i].d).join(";")} />;
        return <g key={i}>{p.kind !== "frame" && <path d={p.d} strokeWidth={p.w + 3} style={{ stroke: "var(--card)" }}>{anim}</path>}<path d={p.d} strokeWidth={p.w} style={{ stroke: COLOR[p.kind] }}>{anim}</path></g>;
      })}
    </svg>
  );
}

/** Plaatje van een apparaat met iemand erop. Een tik laat de beweging zien. Zonder tekening staat hier niets. */
export function MachinePicture({ slug }: { slug: string }) {
  const f = FIGURES[slug];
  if (!f) return null;
  const start = f.draw(0), end = f.draw(1);
  return (
    <Sheet title={f.name} trigger={<button type="button" aria-label={`Zo werkt de ${f.name.toLowerCase()}`} className="w-24 shrink-0 self-start rounded-[10px] hover:bg-raised"><Drawing parts={end} still={start} className="w-full" /></button>}>
      <Drawing parts={start} moving={STEPS.map(f.draw)} className="mx-auto w-full max-w-80 motion-reduce:hidden" />
      <Drawing parts={end} still={start} className="mx-auto hidden w-full max-w-80 motion-reduce:block" />
      <p className="mt-3 text-fg-2">{f.sit}</p><p className="mt-2 font-medium">{f.go}</p>
    </Sheet>
  );
}
/** De apparaten uit een tip naast elkaar, met hun naam. */
export function TipMachines({ slugs }: { slugs?: string[] }) {
  const known = (slugs ?? []).filter((s) => FIGURES[s]);
  return known.length > 0 && <div className="mt-3 flex gap-4">{known.map((s) => <div key={s}><MachinePicture slug={s} /><p className="mt-0.5 text-center text-xs text-fg-2">{FIGURES[s].name}</p></div>)}</div>;
}
