import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { Card, Empty, LinkButton, PageHeader } from "@/components/ui";
import { isDay } from "@/lib/domain/dates";
import { trainingReport } from "@/lib/domain/report";
import { lastDay } from "@/lib/domain/sport-tip";
import { dateLong } from "@/lib/format";
import { getContext } from "@/server/context";
import { coachData } from "@/server/queries";

export const metadata = { title: "Verslag" };
/** Kort verslag van één dag, ook waar een pushmelding naartoe wijst. */
export default async function ReportPage({ searchParams }: { searchParams: Promise<{ dag?: string }> }) {
  const ctx = await getContext(), q = await searchParams, d = await coachData(ctx), day = isDay(q.dag) && q.dag <= ctx.today ? q.dag : lastDay(d), r = day ? trainingReport(d, day) : null;
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: !day || day === ctx.today ? "/activiteiten" : `/activiteiten?dag=${day}`, label: "Activiteiten" }} title={r?.title ?? "Verslag"} sub={day ? <span className="inline-block first-letter:uppercase">{dateLong(day)}</span> : undefined} />
      {!r ? <Empty title="Nog geen verslag" text="Van deze dag staat er nog geen training in Movara. Kwam de melding net binnen, dan verschijnt hij zo vanzelf." action={<LinkButton href="/activiteiten">Naar activiteiten</LinkButton>} /> : <div className="space-y-4">
        <Card><h2 className="mb-3 text-sm font-medium text-fg-2">Resultaten</h2><ul className="space-y-4">{r.results.map((x, i) => <li key={i}><p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{x.label}</span><span className="figure text-right">{x.value}</span></p>{x.notes.map((n) => <p key={n} className="mt-1 text-fg-2">{n}</p>)}</li>)}</ul></Card>
        {r.won.map((t) => <Card key={t.key} className="flex gap-3"><CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-good" strokeWidth={1.75} /><div><h2 className="leading-snug">{t.title}</h2><p className="mt-1 text-fg-2">{t.why}</p><p className="mt-2 font-medium">{t.step}</p></div></Card>)}
        {r.next.length > 0 && <Card><h2 className="mb-3 text-sm font-medium text-fg-2">Let hier de volgende keer op</h2><ul className="space-y-4">{r.next.map((t) => <li key={t.key}><Link href={t.href} className="block"><span className="block font-semibold leading-snug">{t.title}</span><span className="mt-1 block text-fg-2">{t.why}</span><span className="mt-1 block font-medium">{t.step}</span></Link></li>)}</ul></Card>}
      </div>}
    </div>
  );
}
