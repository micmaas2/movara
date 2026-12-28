import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { ActivityItem } from "@/components/activity-row";
import { ChartCard, MixBars } from "@/components/charts";
import { DuplicateReview } from "@/components/duplicate-review";
import { Heatmap } from "@/components/heatmap";
import { Empty, LinkButton, PageHeader, Rows, Stat, Stats } from "@/components/ui";
import { HEAT_WEEKS, heatmap, monthTrend } from "@/lib/domain/activity-stats";
import { addDays, isDay } from "@/lib/domain/dates";
import { trainingReport } from "@/lib/domain/report";
import { goalWeeks } from "@/lib/domain/week-goal";
import { dateLong, dec, monthLong, monthShort } from "@/lib/format";
import { getContext } from "@/server/context";
import { coachData, listedActivities } from "@/server/queries";

export const metadata = { title: "Activiteiten" };
export default async function Activities({ searchParams }: { searchParams: Promise<{ dag?: string }> }) {
  const ctx = await getContext(), { today } = ctx, q = await searchParams, day = isDay(q.dag) && q.dag <= today ? q.dag : today;
  const all = await listedActivities(ctx.profileId), dups = all.filter((a) => a.duplicateOf), own = all.filter((a) => !a.duplicateOf), picked = own.filter((r) => r.date === day);
  const heat = heatmap(own, today, day), latest = heat.to === today, href = (d: string) => (d >= today ? "/activiteiten" : `/activiteiten?dag=${d}`);
  const report = picked.length > 0 && trainingReport(await coachData(ctx), day);
  const weeks = goalWeeks(own.filter((a) => a.countsAsSport), today, ctx.weekGoal);
  const trend = monthTrend(own.filter((a) => a.countsAsSport), today, 6), [previous, current] = trend.slice(-2), val = (n: number | null | undefined) => (n == null ? "–" : dec(n));
  const heatOther = heat.perMonth.some((m) => m.other), work = heat.perMonth.some((m) => m.commute), trendOther = trend.some((t) => t.value?.other);
  return (
    <>
      <PageHeader title="Activiteiten" sub={weeks.total > 1 ? `Weekdoel gehaald in ${weeks.met} van de laatste ${weeks.total} weken` : undefined} actions={<LinkButton href={`/activiteiten/nieuw?datum=${day}`} size="icon" variant="ghost" aria-label="Activiteit toevoegen"><Plus /></LinkButton>} />
      {dups.length > 0 && <DuplicateReview items={dups.map((d) => ({ dup: d, original: own.find((o) => o.id === d.duplicateOf) ?? null }))} today={today} />}
      {!own.length && <div className="mb-6"><Empty title="Nog geen activiteiten" text="Voeg een activiteit met de hand toe, importeer een GPX- of TCX-bestand of koppel een bron." action={<><LinkButton href="/activiteiten/nieuw" variant="primary">Toevoegen</LinkButton><LinkButton href="/instellingen/integraties">Bron koppelen</LinkButton></>} /></div>}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <ChartCard title={latest ? "Afgelopen half jaar" : `${monthLong(heat.from)} tot en met ${monthLong(heat.to)}`} table={{ head: ["", "Sportschool", "met cardio", "Hardlopen", ...(heatOther ? ["Overig"] : []), ...(work ? ["Naar werk"] : [])], rows: heat.perMonth.map((m) => [monthShort(m.month), `${m.gym + m.gymCardio}×`, `${m.gymCardio}×`, `${m.run}×`, ...(heatOther ? [`${m.other}×`] : []), ...(work ? [`${m.commute}×`] : [])]) }}>
          <Heatmap weeks={heat.weeks} months={heat.months} day={day} today={today} />
          <div className="-mx-2 -mb-2 mt-2 flex justify-between"><LinkButton href={href(addDays(heat.from, -1))} size="sm" variant="ghost" scroll={false}><ChevronLeft />Half jaar eerder</LinkButton>{!latest && <LinkButton href={href(addDays(heat.to, HEAT_WEEKS * 7))} size="sm" variant="ghost" scroll={false}>Later<ChevronRight /></LinkButton>}</div>
        </ChartCard>
        <section aria-live="polite">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg first-letter:uppercase">{dateLong(day)}</h2><div className="flex gap-1"><LinkButton href={href(addDays(day, -1))} size="icon" variant="ghost" aria-label="Vorige dag" scroll={false}><ChevronLeft /></LinkButton><LinkButton href={href(addDays(day, 1))} size="icon" variant="ghost" aria-label="Volgende dag" scroll={false} className={day >= today ? "invisible" : ""}><ChevronRight /></LinkButton></div></div>
          {picked.length ? <Rows>{picked.map((a) => <ActivityItem key={a.id} a={a} today={today} showDate={false} badge={a.countsAsSport ? undefined : "Dagelijks"} />)}</Rows> : <p className="text-fg-2">Geen activiteit op deze dag.</p>}
          {report && <LinkButton href={`/verslag?dag=${day}`} className="mt-3 w-full">Verslag van deze dag</LinkButton>}
        </section>
      </div>
      {own.length > 0 && <section className="mt-8">
        <h2 className="mb-3 text-lg">Gemiddeld per week</h2>
        <Stats><Stat label="Deze maand" value={val(current.value?.total)} unit="keer" note="tot en met vandaag" /><Stat label="Vorige maand" value={val(previous.value?.total)} unit="keer" note={previous.value ? monthLong(previous.month) : "nog geen gegevens"} /></Stats>
        <ChartCard className="mt-4" title="Trend" sub="Keren per week. Eén bezoek aan de sportschool telt één keer, wat je er ook doet." table={{ head: ["", "Sportschool", "met cardio", "Hardlopen", ...(trendOther ? ["Overig"] : []), "Totaal"], rows: [...trend].reverse().map((t) => [monthShort(t.month), val(t.value && t.value.gym + t.value.gymCardio), val(t.value?.gymCardio), val(t.value?.run), ...(trendOther ? [val(t.value?.other)] : []), val(t.value?.total)]) }}>
          <MixBars data={trend.map((t) => ({ label: monthShort(t.month), long: monthLong(t.month), ...(t.value ?? { total: 0, gym: 0, gymCardio: 0, run: 0, other: 0 }) }))} />
        </ChartCard>
      </section>}
    </>
  );
}
