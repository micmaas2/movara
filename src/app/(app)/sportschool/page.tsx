import { BlockTimer } from "@/components/block-timer";
import { GymTabs } from "@/components/gym-tabs";
import { TipList, TipText } from "@/components/plan";
import { MachineRow } from "@/components/machine-picture";
import { Card, Empty, PageHeader, Rows } from "@/components/ui";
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
      {p.first && <Card className="mb-4"><TipText t={p.first} /></Card>}
      <GymTabs
        strength={<>
        {p.machines.length ? <Rows>{p.machines.map((m) => <MachineRow key={m.id} m={m} />)}</Rows> : <Empty title="Nog geen apparaten" text="Na een krachttraining met sets staat hier per apparaat wat je kunt aanpassen." />}
        {p.strength.length > 0 && <div className="mt-4"><TipList tips={p.strength} /></div>}
        </>}
        cardio={<><TipList tips={p.cardio} />{p.cardio.some((t) => t.key === "ride_blocks") && <BlockTimer />}</>}
      />
    </div>
  );
}
