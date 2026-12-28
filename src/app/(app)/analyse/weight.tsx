import { BodyActions, DeleteWeight } from "@/components/body-client";
import { ChartCard, Trend } from "@/components/charts";
import { PeriodFilter } from "@/components/filters";
import { measurementName } from "@/lib/labels";
import { Empty, Rows, Section, Stat, Stats } from "@/components/ui";
import { movingAverage, weeklySlope, weightVerdict } from "@/lib/domain/body";
import { addDays, buckets, monthStart, parsePeriod, weekStart } from "@/lib/domain/dates";
import { GOAL_LABEL } from "@/lib/domain/types";
import { dateFull, dateRelative, dateShort, dec, inputNum, monthLong, signed } from "@/lib/format";
import { measurements } from "@/server/body";
import type { Ctx } from "@/server/context";
import { weightPoints } from "@/server/queries";

/** Gewicht en maten, onder Analyse. Geen component maar een functie: de versie zonder server kent geen async deelcomponenten. */
export async function weightSection(ctx: Ctx, periode?: string) {
  const { today } = ctx, [w, ms] = await Promise.all([weightPoints(ctx.profileId), measurements(ctx.profileId)]), period = parsePeriod(periode), ma = movingAverage(w), from = buckets(period, today, w[0]?.date)[0].start, show = w.map((p, i) => ({ date: p.date, value: ma[i].value, raw: p.value })).filter((p) => p.date >= from);
  const mean = (a: string, b: string) => { const x = w.filter((p) => p.date >= a && p.date <= b); return x.length ? x.reduce((n, p) => n + p.value, 0) / x.length : null; }, ws = weekStart(today), wk = mean(ws, today), pw = mean(addDays(ws, -7), addDays(ws, -1)), slope = weeklySlope(w.filter((p) => p.date > addDays(today, -35))), verdict = slope && wk ? weightVerdict(ctx.goal, wk, slope.perWeek) : null;
  const fat = w.flatMap((p) => (p.fat ? [{ date: p.date, value: p.fat }] : [])), fatAvg = movingAverage(fat), fatShow = fat.map((p, i) => ({ date: p.date, value: fatAvg[i].value, raw: p.value })).filter((p) => p.date >= from);
  const months = [...new Set(w.map((p) => monthStart(p.date)))].slice(-7).map((m) => ({ m, v: mean(m, `${m.slice(0, 7)}-31`)! })), kinds = [...ms.keys()].filter((k) => !["waist", "chest", "arm", "thigh"].includes(k));
  return (
    <>
      <BodyActions today={today} weight={inputNum(w.at(-1)?.value)} extra={kinds} />
      {!w.length ? <Empty title="Nog geen gewicht" text="Weeg jezelf een paar keer per week, liefst 's ochtends. Movara kijkt naar het gemiddelde, niet naar losse uitschieters." /> : <>
        <Stats><Stat label="Laatste meting" value={dec(w.at(-1)!.value)} unit="kg" note={dateRelative(w.at(-1)!.date, today)} />{wk !== null && <Stat label="Deze week" value={dec(wk)} unit="kg" note={pw !== null ? `${signed(wk - pw)} kg t.o.v. vorige week` : "gemiddeld"} />}{slope && <Stat label="Trend" value={signed(slope.perWeek, 2)} unit="kg/week" note="laatste 5 weken" />}</Stats>
        {verdict && <p className="mt-3 text-fg-2">{verdict === "ok" ? `Dit past bij je doel ${GOAL_LABEL[ctx.goal].toLowerCase()}.` : `Voor je doel ${GOAL_LABEL[ctx.goal].toLowerCase()} ${verdict === "below" ? (ctx.goal === "fat_loss" ? "gaat je gewicht sneller omlaag dan aan te raden is" : "stijgt je gewicht langzamer dan gebruikelijk") : ctx.goal === "fat_loss" ? "daalt je gewicht langzamer dan gebruikelijk" : "stijgt je gewicht sneller dan gebruikelijk"}.`}</p>}
        <Section title="Gewicht"><PeriodFilter value={period} /><ChartCard title="Voortschrijdend gemiddelde" sub="Lijn is het 7-daags gemiddelde, punten zijn metingen" table={{ head: ["Datum", "Meting", "Gemiddeld"], rows: [...show].reverse().map((p) => [dateShort(p.date), dec(p.raw), dec(p.value)]) }}><Trend data={show} unit="kg" valueLabel="Gemiddeld" height={260} /></ChartCard>{fatShow.length > 0 && <div className="mt-4"><ChartCard title="Vetpercentage" sub="Een schatting van je weegschaal. Kijk naar de lijn over weken, niet naar losse dagen" value={`${dec(fatShow.at(-1)!.value)}%`} table={{ head: ["Datum", "Meting", "Gemiddeld"], rows: [...fatShow].reverse().map((p) => [dateShort(p.date), `${dec(p.raw)}%`, `${dec(p.value)}%`]) }}><Trend data={fatShow} unit="%" valueLabel="Gemiddeld" height={200} /></ChartCard></div>}</Section>
        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-4"><Section title="Per maand" sub="Gemiddeld gewicht" className="mt-0"><Rows>{months.map((x, i) => <div key={x.m} className="flex justify-between px-4 py-3"><span className="first-letter:uppercase">{monthLong(x.m)}</span><span className="figure">{dec(x.v)} kg<span className="ml-3 inline-block w-16 text-right font-normal text-fg-2">{i ? signed(x.v - months[i - 1].v) : ""}</span></span></div>).reverse()}</Rows></Section>
          <Section title="Laatste metingen" className="mt-0"><Rows>{[...w].reverse().slice(0, 7).map((p) => <div key={p.id} className="flex items-center justify-between py-1 pl-4 pr-2"><span>{dateRelative(p.date, today)}</span><span className="figure flex items-center gap-1">{dec(p.value)} kg<DeleteWeight id={p.id} /></span></div>)}</Rows></Section></div>
      </>}
      <Section title="Omtrekmaten" sub="Gemeten met een meetlint">{ms.size ? <div className="grid gap-4 sm:grid-cols-2">{[...ms].map(([k, pts]) => { const first = pts[0], last = pts.at(-1)!; return <ChartCard key={k} title={measurementName(k)} sub={pts.length > 1 ? `${signed(last.value - first.value)} cm sinds ${dateFull(first.date)}` : dateFull(last.date)} value={`${dec(last.value)} cm`} table={{ head: ["Datum", "Cm"], rows: [...pts].reverse().map((p) => [dateShort(p.date), dec(p.value)]) }}>{pts.length > 1 ? <Trend data={pts} unit="cm" height={150} /> : null}</ChartCard>; })}</div> : <p className="text-fg-2">Meet taille, borst, arm en bovenbeen bijvoorbeeld elke vier weken, steeds op dezelfde plek.</p>}</Section>
      <p className="mt-6 text-sm text-fg-3">Gewicht en maten zijn metingen. Movara leidt daar geen spiergroei in kilo&apos;s uit af, want dat kan niet betrouwbaar.</p>
    </>
  );
}
