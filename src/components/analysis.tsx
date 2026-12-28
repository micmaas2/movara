import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FitnessPoint } from "@/lib/domain/fitness";
import { SAME, type StrengthTrend } from "@/lib/domain/strength-tests";
import { dateRelative, dec, pct } from "@/lib/format";
import { WeighButton } from "./body-client";
import { Card } from "./ui";

const Big = ({ value, children }: { value: string; children?: ReactNode }) => <p className="leading-tight"><span className="figure mr-1 text-3xl">{value}</span> <span className="text-sm text-fg-2">{children}</span></p>;
const Head = ({ title }: { title: string }) => <div className="flex items-center justify-between"><h2 className="text-base">{title}</h2><ChevronRight aria-hidden className="size-5 text-fg-3" strokeWidth={1.75} /></div>;
const Tile = ({ href, title, children }: { href: string; title: string; children: ReactNode }) => <Link href={href} data-testid="onderdeel" className="block rounded-2xl border bg-card p-4 transition-colors duration-150 hover:bg-raised"><Head title={title} />{children}</Link>;

const HALF = 32;
/** Een balkje per apparaat, omhoog is sterker. De namen staan op de pagina erachter. */
function Changes({ changes }: { changes: number[] }) {
  const top = Math.max(0.05, ...changes.map(Math.abs));
  return (
    <div role="img" aria-label={`Verschil per apparaat met 3 maanden geleden: ${changes.map((c) => (Math.abs(c) < SAME ? "gelijk" : pct(c))).join(", ")}`} className="relative mt-3 flex gap-2" style={{ height: HALF * 2 }}>
      <span className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
      {changes.map((c, i) => { const same = Math.abs(c) < SAME, h = same ? 3 : (Math.abs(c) / top) * HALF; return <span key={i} className="relative max-w-10 flex-1"><span className="absolute inset-x-0 rounded-[4px]" style={{ height: h, top: same ? HALF - 1.5 : c > 0 ? HALF - h : HALF, background: same ? "var(--enough-none)" : c > 0 ? "var(--good)" : "var(--enough-low)" }} /></span>; })}
    </div>
  );
}
export function StrengthTile({ trends, text }: { trends: StrengthTrend[]; /** Zonder krachtmetingen. */ text: string }) {
  const changes = trends.flatMap((t) => t.change ?? []).sort((a, b) => b - a);
  return (
    <Tile href="/analyse?deel=kracht" title="Kracht">
      {changes.length ? <><Big value={`${changes.filter((c) => c >= SAME).length} van ${changes.length}`}>apparaten sterker</Big><Changes changes={changes} /><p className="mt-2 text-2xs text-fg-2">Elk balkje is een apparaat, tegenover 3 maanden geleden</p></> : <p className="mt-1 text-fg-2">{text}</p>}
    </Tile>
  );
}

const W = 340, H = 80, PAD = 8;
/** Het verloop in het klein. De grafiek met assen en tabel staat op de pagina erachter. */
export function Spark({ line, target, label = `Doel ${dec(target ?? 0)}` }: { line: FitnessPoint[]; target: number | null; label?: string }) {
  const t = line.map((p) => Date.parse(p.date)), all = [...line.map((p) => p.value), ...(target ? [target] : [])], lo = Math.min(...all), hi = Math.max(...all), long = t.at(-1)! - t[0] || 1, high = hi - lo || 1;
  const x = (n: number) => PAD + ((n - t[0]) / long) * (W - 2 * PAD), y = (v: number) => H - PAD - ((v - lo) / high) * (H - 2 * PAD - (target ? 12 : 0));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Van ${dec(line[0].value)} naar ${dec(line.at(-1)!.value)}${target ? `, ${label.toLowerCase()}` : ""}`} className="mt-2 w-full">
      {target && <><line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="var(--fg-2)" strokeDasharray="5 4" /><text x={W} y={y(target) - 6} textAnchor="end" fontSize="12" fill="var(--fg-2)">{label}</text></>}
      <polyline points={line.map((p, i) => `${x(t[i])},${y(p.value)}`).join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /><circle cx={x(t.at(-1)!)} cy={y(line.at(-1)!.value)} r="4.5" fill="var(--accent)" />
    </svg>
  );
}
export function FitnessTile({ line, target, text }: { line: FitnessPoint[]; target: number | null; /** Zonder VO2 max. */ text: string }) {
  const now = line.at(-1)?.value, left = target && now ? Math.round((target - now) * 10) / 10 : null;
  return (
    <Tile href="/analyse?deel=cardio" title="Conditie">
      {now ? <><Big value={dec(now)}>VO2 max{left !== null && (left > 0 ? `, nog ${dec(left)} tot je doel` : ", doel gehaald")}</Big>{line.length > 1 && <Spark line={line} target={target} />}</> : <p className="mt-1 text-fg-2">{text}</p>}
    </Tile>
  );
}

export function WeightTile({ last, trend, today, initial }: { last: { date: string; value: number } | undefined; /** Pas als er genoeg metingen zijn. */ trend: string | null; today: string; initial: string }) {
  return (
    <Card data-testid="onderdeel">
      <Link href="/analyse?deel=gewicht" className="-m-2 block rounded-lg p-2 hover:bg-raised"><Head title="Gewicht" /></Link>
      <div className="flex items-center justify-between gap-3">{last ? <Big value={dec(last.value)}>kg, {trend ? trend.toLowerCase() : dateRelative(last.date, today).toLowerCase()}</Big> : <p className="text-fg-2">Nog geen meting</p>}<WeighButton today={today} weight={initial} /></div>
    </Card>
  );
}
