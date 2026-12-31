import { cn } from "@/lib/cn";
import type { MetricKey, RecoveryMetric, RecoveryState, RecoveryView } from "@/lib/domain/recovery-day";
import { movingAverage } from "@/lib/domain/body";
import { addDays } from "@/lib/domain/dates";
import { dateShort, dec, duration } from "@/lib/format";
import { ChartCard, Trend, type Unit } from "./charts";
import { Card, Rows, Section } from "./ui";

const INFO: Record<MetricKey, { label: string; unit: Unit; note: string; night: boolean }> = {
  wakker: { label: "Body Battery bij opstaan", unit: "count", note: "Van 0 tot 100", night: true },
  opladen: { label: "Opladen per uur slaap", unit: "count", note: "Punten Body Battery erbij, per uur", night: true },
  verbruik: { label: "Verbruik per uur", unit: "count", note: "Punten eraf, van opstaan tot slapen", night: false },
  rust: { label: "Rusthartslag", unit: "bpm", note: "Lager is meestal beter", night: true },
  stress: { label: "Stress", unit: "count", note: "Gemiddeld per dag, van 0 tot 100", night: false },
  slaap: { label: "Slaapduur", unit: "sleep", note: "In uren per nacht", night: true },
  score: { label: "Slaapscore", unit: "count", note: "Schatting van Movara uit duur, diepe slaap, REM en wakker liggen. Niet het cijfer van Garmin", night: true },
  adem: { label: "Ademhaling in de nacht", unit: "count", note: "Keer per minuut", night: true },
};
const ORDER: MetricKey[] = ["wakker", "opladen", "verbruik", "rust", "stress", "slaap", "score", "adem"];
export const COLOR: Record<RecoveryState, string> = { goed: "var(--good)", normaal: "var(--fg-3)", minder: "var(--enough-low)" };
const WORD: Record<RecoveryState, string> = { goed: "Gunstiger", normaal: "Zoals meestal", minder: "Ongunstiger" };
const show = (v: number, u: Unit) => (u === "sleep" ? duration(v * 60) : u === "bpm" ? dec(v, 0) : dec(v));

const W = 340, H = 120, L = 26, B = 18;
/** Het verloop over drie dagen. Garmin geeft een paar punten per dag, daartussen is de lijn recht. De banen zijn je nachten. */
export function BatteryCurve({ curve }: { curve: RecoveryView["curve"] }) {
  const p = curve.points;
  if (p.length < 3) return null;
  const from = p[0][0], long = p.at(-1)![0] - from || 1, x = (t: number) => L + ((Math.min(Math.max(t, from), from + long) - from) / long) * (W - L - 6), y = (v: number) => 6 + (1 - v / 100) * (H - B - 6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Verloop van je Body Battery, van ${p[0][1]} naar ${p.at(-1)![1]}`} className="w-full">
      {curve.nights.map(([a, b]) => <g key={a}><rect x={x(a)} width={Math.max(0, x(b) - x(a))} y="6" height={H - B - 6} fill="var(--raised)" /><text x={(x(a) + x(b)) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="var(--fg-2)">nacht</text></g>)}
      {[0, 50, 100].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke="var(--grid)" /><text x={L - 5} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--fg-3)">{v}</text></g>)}
      {p.slice(1).map((q, i) => <line key={q[0]} x1={x(p[i][0])} y1={y(p[i][1])} x2={x(q[0])} y2={y(q[1])} stroke={q[1] > p[i][1] ? "var(--good)" : "var(--accent)"} strokeWidth="2.5" strokeLinecap="round" />)}
      <circle cx={x(p.at(-1)![0])} cy={y(p.at(-1)![1])} r="4" fill={p.at(-1)![1] > p.at(-2)![1] ? "var(--good)" : "var(--accent)"} />
    </svg>
  );
}

function Line({ m }: { m: RecoveryMetric }) {
  const i = INFO[m.key];
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <span><span className="block">{i.label}</span><span className="block text-2xs text-fg-2">{i.night ? "Vandaag" : "Gisteren"}{m.usual !== null && `, meestal ${show(m.usual, i.unit)}`}</span></span>
      <span className="text-right"><span className="figure block text-lg leading-tight">{m.now ? show(m.now.value, i.unit) : "-"}</span>{m.state && m.state !== "normaal" && <span className={cn("flex items-center justify-end gap-1 text-2xs text-fg-2")}><span aria-hidden className="size-2 rounded-full" style={{ background: COLOR[m.state] }} />{WORD[m.state]}</span>}</span>
    </div>
  );
}

export function RecoveryPart({ view }: { view: RecoveryView }) {
  const since = addDays(view.date, -90);
  return (
    <>
      <Card data-testid="herstel"><h2 className="text-lg leading-snug">{view.verdict.title}</h2><p className="mt-1 text-fg-2">{view.verdict.text}</p></Card>
      {view.curve.points.length > 2 && <Card className="mt-3"><h3 className="leading-snug">Verloop van je Body Battery</h3><p className="mb-3 text-sm text-fg-2">Groen is opladen, oranje is verbruik. Garmin geeft een paar punten per dag</p><BatteryCurve curve={view.curve} /></Card>}
      <Section title="Vergeleken met je laatste zes weken" sub="Er staat alleen iets bij als het duidelijk anders is dan meestal"><Rows>{ORDER.map((k) => view.metrics[k]).filter((m) => m.points.length).map((m) => <Line key={m.key} m={m} />)}</Rows></Section>
      <Section title="Laatste drie maanden" sub="De lijn is het gemiddelde over 7 dagen"><div className="space-y-3">{ORDER.map((k) => view.metrics[k]).filter((m) => m.points.length > 1).map((m) => {
        const avg = movingAverage(m.points), pts = m.points.map((p, i) => ({ date: p.date, value: avg[i].value, raw: p.value })).filter((p) => p.date >= since), i = INFO[m.key];
        return <ChartCard key={m.key} title={i.label} sub={i.note} table={{ head: ["Datum", "Waarde", "Gemiddeld"], rows: [...pts].reverse().map((p) => [dateShort(p.date), show(p.raw, i.unit), show(p.value, i.unit)]) }}><Trend data={pts} unit={i.unit} valueLabel="Gemiddeld" rawLabel="Die dag" height={160} /></ChartCard>;
      })}</div></Section>
      <p className="mt-4 text-sm text-fg-2">Dit zijn aanwijzingen van je horloge, geen medisch oordeel. Voel je je anders dan de cijfers zeggen, ga dan af op je gevoel.</p>
    </>
  );
}
