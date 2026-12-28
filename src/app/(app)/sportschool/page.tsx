import { TipRows, TipText } from "@/components/plan";
import { MachineRow } from "@/components/machine-picture";
import { Card, Empty, PageHeader, Rows, Section } from "@/components/ui";
import { analyse } from "@/lib/domain/insights";
import { gymPlan } from "@/lib/domain/plan";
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
        {p.machines.length ? <Rows>{p.machines.map((m) => <MachineRow key={m.id} m={m} />)}</Rows> : <Empty title="Nog geen apparaten" text="Na een krachttraining met sets staat hier per apparaat wat je kunt aanpassen." />}
      </Section>
      <Section title="Daarna cardio"><TipRows tips={p.cardio} /></Section>
      {p.strength.length > 0 && <Section title="Ook goed voor je kracht"><TipRows tips={p.strength} /></Section>}
    </div>
  );
}
