import { cn } from "@/lib/cn";
import type { Attention } from "@/lib/domain/muscle-attention";
import { BodyMap } from "./body-map";

/** Hoe ver een spier is op weg naar genoeg. Een volle balk is genoeg. */
export const EnoughBar = ({ level, className }: { level: number; className?: string }) => <span aria-hidden className={cn("h-2.5 overflow-hidden rounded-[4px] bg-track", className)}><span className={cn("block h-full rounded-[4px]", level >= 1 ? "bg-good" : "bg-enough-low")} style={{ width: `${level * 100}%` }} /></span>;

/** Het spierfiguur met drie standen: genoeg, te weinig en niets. */
export function EnoughFigure({ data, label, active, className }: { data: Attention; label: string; active?: string | null; className?: string }) {
  return <BodyMap enough className={className} active={active as never} label={label} level={Object.fromEntries(data.muscles.map((m) => [m.id, m.level]))} />;
}
export const EnoughLegend = ({ className }: { className?: string }) => (
  <ul aria-label="Kleuren" className={cn("flex justify-center gap-4 text-sm text-fg-2", className)}>
    {[["Genoeg", "bg-good"], ["Te weinig", "bg-enough-low"], ["Niets", "bg-enough-none"]].map(([t, c]) => <li key={t} className="flex items-center gap-1.5"><span aria-hidden className={cn("size-3 rounded-[4px]", c)} />{t}</li>)}
  </ul>
);
