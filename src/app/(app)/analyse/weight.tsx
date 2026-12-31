import { BodyActions, DeleteWeight } from "@/components/body-client";
import { ChartCard, Trend } from "@/components/charts";
import { VisceralGoal } from "@/components/visceral-goal";
import { Card, Empty, KeyValues, Rows, Section } from "@/components/ui";
import { movingAverage } from "@/lib/domain/body";
import { addDays } from "@/lib/domain/dates";
import { estimateFat } from "@/lib/domain/weight-parse";
import { dateRelative, dateShort, dec, inputNum } from "@/lib/format";
import type { Ctx } from "@/server/context";
import { compositions, weightPoints } from "@/server/queries";

/** Gewicht over het laatste jaar, achter Analyse. Geen component maar een functie: de versie zonder server kent geen async deelcomponenten. */
export async function weightSection(ctx: Ctx) {
  const { today } = ctx, w = await weightPoints(ctx.profileId), body = await compositions(ctx.profileId), goal = ctx.settings.visceralGoal, organ = body.flatMap((b) => (b.visceral === null ? [] : [{ date: b.date, value: b.visceral }])), now = body.at(-1), before = body.at(-2), fat = estimateFat(w).filter((p) => p.date >= addDays(today, -365)), measured = fat.filter((p) => p.measured), last = measured.at(-1);
  const smooth = (pts: { date: string; value: number }[]) => { const avg = movingAverage(pts); return pts.map((p, i) => ({ date: p.date, value: avg[i].value, raw: p.value })).filter((p) => p.date >= addDays(today, -365)); };
  const table = (pts: ReturnType<typeof smooth>, unit: string) => ({ head: ["Datum", "Meting", "Gemiddeld"], rows: [...pts].reverse().map((p) => [dateShort(p.date), `${dec(p.raw)}${unit}`, `${dec(p.value)}${unit}`]) }), kg = smooth(w);
  const change = (a: number | null, b: number | null | undefined, unit: string) => { if (a === null) return "-"; const d = b == null ? null : Math.round((a - b) * 10) / 10; return <>{dec(a)}{unit}{d !== null && <span className="ml-2 text-sm font-normal text-fg-2">{d === 0 ? "gelijk" : `${d > 0 ? "+" : "−"}${dec(Math.abs(d))}`}</span>}</>; };
  return (
    <>
      <BodyActions today={today} weight={inputNum(w.at(-1)?.value)} />
      {!w.length ? <Empty title="Nog geen gewicht" text="Weeg jezelf een paar keer per week, liefst 's ochtends. Movara kijkt naar het gemiddelde, niet naar losse uitschieters." /> : <>
        <ChartCard title="Gewicht" sub="De lijn is het gemiddelde over 7 dagen" value={`${dec(w.at(-1)!.value)} kg`} table={table(kg, " kg")}><Trend data={kg} unit="kg" valueLabel="Gemiddeld" height={200} /></ChartCard>
        {last && <ChartCard className="mt-3" title="Vetpercentage" sub={`Gemeten op ${dateShort(last.date)}`} value={`${dec(last.value)}%`} table={{ head: ["Datum", "Vet", "Soort"], rows: [...fat].reverse().map((p) => [dateShort(p.date), `${dec(p.value)}%`, p.measured ? "Gemeten" : "Geschat"]) }}>
          <Trend estimate={fat.length > measured.length} data={fat.map((p) => ({ date: p.date, value: p.value, label: p.measured ? "Gemeten" : "Geschat", ...(p.measured && { raw: p.value }) }))} unit="%" height={180} />
          {fat.length > measured.length && <><p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-2"><span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-accent" />Gemeten, bij COMMIT of zelf ingevuld</span><span className="flex items-center gap-1.5"><span aria-hidden className="w-5 border-t-2 border-dashed border-accent" />Geschat uit je gewicht</span></p>{!fat.at(-1)!.measured && <p className="mt-1 text-sm text-fg-2">Schatting voor {dateShort(fat.at(-1)!.date)}: {dec(fat.at(-1)!.value)}%.</p>}</>}
        </ChartCard>}
        {organ.length > 0 && <ChartCard className="mt-3" title="Visceraal vet" sub={`Vet rond je organen, gemeten op ${dateShort(organ.at(-1)!.date)}`} value={<>{dec(organ.at(-1)!.value)}{goal !== null && <span className="ml-2 text-sm font-normal text-fg-2">{organ.at(-1)!.value <= goal ? "doel gehaald" : `nog ${dec(organ.at(-1)!.value - goal)} tot je doel`}</span>}</>} table={{ head: ["Datum", "Niveau"], rows: [...organ].reverse().map((p) => [dateShort(p.date), dec(p.value)]) }}>
          <Trend data={organ} unit="score" valueLabel="Niveau" target={goal === null ? undefined : { value: goal, label: "Doel" }} height={180} /><p className="mt-2 text-sm text-fg-2">Onder de 10 geldt als gezond, volgens de weegschalenmaker InBody. Het is een schatting in hele stappen: één stap verschil kan toeval zijn.</p><VisceralGoal value={goal} />
        </ChartCard>}
        {now && <Card className="mt-3"><h3 className="leading-snug">Meting in de gym</h3><p className="mb-3 text-sm text-fg-2">{dateShort(now.date)}{before && `, verschil met ${dateShort(before.date)}`}</p><KeyValues rows={[{ label: "Spiermassa", value: change(now.muscleKg, before?.muscleKg, " kg") }, { label: "Vetmassa", value: change(now.fatKg, before?.fatKg, " kg") }, { label: "Vetvrije massa", value: change(now.leanKg, before?.leanKg, " kg") }, { label: "Vocht", value: change(now.waterL, before?.waterL, " liter") }]} /></Card>}
        {measured.length > 0 && <Section title="Vet gemeten"><Rows>{[...measured].reverse().slice(0, 8).map((p) => <div key={p.date} className="flex items-center justify-between px-4 py-3"><span>{dateRelative(p.date, today)}</span><span className="figure">{dec(p.value)}%</span></div>)}</Rows></Section>}
        <Section title="Laatste metingen"><Rows>{[...w].reverse().slice(0, 5).map((p) => <div key={p.id} className="flex items-center justify-between py-1 pl-4 pr-2"><span>{dateRelative(p.date, today)}</span><span className="figure flex items-center gap-1">{dec(p.value)} kg<DeleteWeight id={p.id} /></span></div>)}</Rows></Section>
      </>}
    </>
  );
}
