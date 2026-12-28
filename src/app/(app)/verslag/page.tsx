import { CardioReport, FactLine, NextSteps, StrengthReport } from "@/components/report";
import { Empty, LinkButton, PageHeader } from "@/components/ui";
import { isDay } from "@/lib/domain/dates";
import { reportView } from "@/lib/domain/report-view";
import { lastDay } from "@/lib/domain/sport-tip";
import { dateShort } from "@/lib/format";
import { getContext } from "@/server/context";
import { coachData } from "@/server/queries";

export const metadata = { title: "Verslag" };
/** Verslag in beeld van één dag, ook waar een pushmelding naartoe wijst. */
export default async function ReportPage({ searchParams }: { searchParams: Promise<{ dag?: string }> }) {
  const ctx = await getContext(), q = await searchParams, d = await coachData(ctx), day = isDay(q.dag) && q.dag <= ctx.today ? q.dag : lastDay(d), v = day ? reportView(d, day) : null;
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: !day || day === ctx.today ? "/activiteiten" : `/activiteiten?dag=${day}`, label: "Activiteiten" }} title={v ? (v.strength && v.cardio.length ? "Je training" : v.report.title) : "Verslag"} actions={day && <span className="pb-1 text-sm text-fg-2">{day === ctx.today ? "Vandaag" : dateShort(day)}</span>} />
      {!v ? <Empty title="Nog geen verslag" text="Van deze dag staat er nog geen training in Movara. Kwam de melding net binnen, dan verschijnt hij zo vanzelf." action={<LinkButton href="/activiteiten">Naar activiteiten</LinkButton>} /> : <div className="-mt-1 space-y-3">
        {v.busy && <p role="status" className="rounded-xl bg-raised px-3 py-2 text-sm text-fg-2">Nog bezig? Wat je nu nog doet, komt er vanzelf bij.</p>}
        {v.fact && <FactLine fact={v.fact} />}
        {v.strength && <StrengthReport v={v.strength} won={v.report.won.filter((t) => v.cardio.length === 0 || !/run|ride/.test(t.key))} />}
        {v.cardio.map((c, i) => <CardioReport key={c.id} v={c} won={i ? [] : v.report.won.filter((t) => !v.strength || /run|ride/.test(t.key))} />)}
        <NextSteps items={v.next} />
      </div>}
    </div>
  );
}
