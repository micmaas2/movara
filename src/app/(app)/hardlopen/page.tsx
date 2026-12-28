import { TipList, TipText } from "@/components/plan";
import { Card, KeyValues, PageHeader, Section } from "@/components/ui";
import { analyse } from "@/lib/domain/insights";
import { runPlan } from "@/lib/domain/plan";
import { dateRelative } from "@/lib/format";
import { getContext } from "@/server/context";
import { coachData, hiddenInsights } from "@/server/queries";

export const metadata = { title: "Hardlopen" };
export default async function Run() {
  const ctx = await getContext(), [d, hidden] = await Promise.all([coachData(ctx), hiddenInsights(ctx.profileId)]), p = runPlan(d, analyse(d).filter((i) => !hidden.has(i.key)));
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Hardlopen" />
      {p.first && <Card className="mb-4"><TipText t={p.first} /></Card>}
      <Section title="Voor deze loop" className="mt-0"><Card data-testid="loop"><TipText t={p.today} />{(p.limit || p.last) && <div className="mt-4 border-t pt-3"><KeyValues rows={[...(p.limit ? [{ label: "Rustig is onder", value: `${p.limit + 1} slagen per minuut` }] : []), ...(p.last ? [{ label: "Laatste loop", value: dateRelative(p.last.date, ctx.today) }] : [])]} />{p.last && <p className="mt-1 text-sm text-fg-2">{p.last.text}</p>}</div>}</Card></Section>
      {p.later.length > 0 && <Section title="Voor een andere keer"><TipList tips={p.later} /></Section>}
    </div>
  );
}
