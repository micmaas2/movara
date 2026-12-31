import { BodyActions, DeleteWeight } from "@/components/body-client";
import { ChartCard, Trend } from "@/components/charts";
import { Empty, Rows, Section } from "@/components/ui";
import { movingAverage } from "@/lib/domain/body";
import { addDays } from "@/lib/domain/dates";
import { estimateFat } from "@/lib/domain/weight-parse";
import { dateRelative, dateShort, dec, inputNum } from "@/lib/format";
import type { Ctx } from "@/server/context";
import { weightPoints } from "@/server/queries";

/** Gewicht over het laatste jaar, achter Analyse. Geen component maar een functie: de versie zonder server kent geen async deelcomponenten. */
export async function weightSection(ctx: Ctx) {
  const { today } = ctx, w = await weightPoints(ctx.profileId), fat = estimateFat(w).filter((p) => p.date >= addDays(today, -365)), measured = fat.filter((p) => p.measured), last = measured.at(-1);
  const smooth = (pts: { date: string; value: number }[]) => { const avg = movingAverage(pts); return pts.map((p, i) => ({ date: p.date, value: avg[i].value, raw: p.value })).filter((p) => p.date >= addDays(today, -365)); };
  const table = (pts: ReturnType<typeof smooth>, unit: string) => ({ head: ["Datum", "Meting", "Gemiddeld"], rows: [...pts].reverse().map((p) => [dateShort(p.date), `${dec(p.raw)}${unit}`, `${dec(p.value)}${unit}`]) }), kg = smooth(w);
  return (
    <>
      <BodyActions today={today} weight={inputNum(w.at(-1)?.value)} />
      {!w.length ? <Empty title="Nog geen gewicht" text="Weeg jezelf een paar keer per week, liefst 's ochtends. Movara kijkt naar het gemiddelde, niet naar losse uitschieters." /> : <>
        <ChartCard title="Gewicht" sub="De lijn is het gemiddelde over 7 dagen" value={`${dec(w.at(-1)!.value)} kg`} table={table(kg, " kg")}><Trend data={kg} unit="kg" valueLabel="Gemiddeld" height={200} /></ChartCard>
        {last && <ChartCard className="mt-3" title="Vetpercentage" sub={`Gemeten op ${dateShort(last.date)}`} value={`${dec(last.value)}%`} table={{ head: ["Datum", "Vet", "Soort"], rows: [...fat].reverse().map((p) => [dateShort(p.date), `${dec(p.value)}%`, p.measured ? "Gemeten" : "Geschat"]) }}>
          <Trend estimate={fat.length > measured.length} data={fat.map((p) => ({ date: p.date, value: p.value, label: p.measured ? "Gemeten" : "Geschat", ...(p.measured && { raw: p.value }) }))} unit="%" height={180} />
          {fat.length > measured.length && <><p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-2"><span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-accent" />Gemeten, bij COMMIT of zelf ingevuld</span><span className="flex items-center gap-1.5"><span aria-hidden className="w-5 border-t-2 border-dashed border-accent" />Geschat uit je gewicht</span></p>{!fat.at(-1)!.measured && <p className="mt-1 text-sm text-fg-2">Schatting voor {dateShort(fat.at(-1)!.date)}: {dec(fat.at(-1)!.value)}%.</p>}</>}
        </ChartCard>}
        {measured.length > 0 && <Section title="Vet gemeten"><Rows>{[...measured].reverse().slice(0, 8).map((p) => <div key={p.date} className="flex items-center justify-between px-4 py-3"><span>{dateRelative(p.date, today)}</span><span className="figure">{dec(p.value)}%</span></div>)}</Rows></Section>}
        <Section title="Laatste metingen"><Rows>{[...w].reverse().slice(0, 5).map((p) => <div key={p.id} className="flex items-center justify-between py-1 pl-4 pr-2"><span>{dateRelative(p.date, today)}</span><span className="figure flex items-center gap-1">{dec(p.value)} kg<DeleteWeight id={p.id} /></span></div>)}</Rows></Section>
      </>}
    </>
  );
}
