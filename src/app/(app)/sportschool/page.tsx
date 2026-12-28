import { TipList, TipText } from "@/components/plan";
import { MachinePicture } from "@/components/machine-picture";
import { Badge, Card, Empty, PageHeader, Rows, Section } from "@/components/ui";
import { cn } from "@/lib/cn";
import { analyse } from "@/lib/domain/insights";
import { gymPlan, MOVE_LABEL } from "@/lib/domain/plan";
import { getContext } from "@/server/context";
import { coachData, hiddenInsights } from "@/server/queries";

export const metadata = { title: "Naar de sportschool" };
/** Om op te kijken tijdens het trainen: per apparaat wat je doet. Er valt hier niets te starten of bij te houden. */
export default async function Gym() {
  const ctx = await getContext(), [d, hidden] = await Promise.all([coachData(ctx), hiddenInsights(ctx.profileId)]), p = gymPlan(d, analyse(d).filter((i) => !hidden.has(i.key)));
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Naar de sportschool" />
      {p.first && <Card><TipText t={p.first} /></Card>}
      <Section title="Kracht">
        {p.machines.length ? <Rows>{p.machines.map((m) => <div key={m.id} className="flex gap-3 px-4 py-3" data-testid="apparaat"><MachinePicture slug={m.id} /><div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{m.name}</h3><Badge className={cn(m.move === "same" ? "text-fg-2" : "text-accent-text")}>{MOVE_LABEL[m.move]}</Badge></div>
          <p className="mt-0.5 font-medium">{m.now}</p><p className="mt-0.5 text-sm text-fg-2">{m.why}</p></div></div>)}</Rows> : <Empty title="Nog geen apparaten" text="Na een krachttraining met sets staat hier per apparaat wat je kunt aanpassen." />}
        {p.strength.length > 0 && <div className="mt-4"><TipList tips={p.strength} /></div>}
      </Section>
      <Section title="Cardio"><TipList tips={p.cardio} /></Section>
    </div>
  );
}
