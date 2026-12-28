import { BlockTimer } from "@/components/block-timer";
import { GymTabs } from "@/components/gym-tabs";
import { EasyRide } from "@/components/run-plan";
import { TipLine, TipList } from "@/components/plan";
import { MachineRow } from "@/components/machine-picture";
import { LooseSets } from "@/components/loose-sets";
import { Empty, PageHeader, Rows } from "@/components/ui";
import { analyse } from "@/lib/domain/insights";
import { nextUp } from "@/lib/domain/next-up";
import { lastSets, looseExercises } from "@/lib/domain/loose-sets";
import { gymPlan } from "@/lib/domain/plan";
import { getContext } from "@/server/context";
import { coachData, exerciseLibrary, hiddenInsights, looseSets } from "@/server/queries";

export const metadata = { title: "Naar de gym" };
/** Om op te kijken tijdens het trainen: per apparaat wat je doet. Er valt hier niets te starten. Een set buiten EGYM kun je wel toevoegen. */
export default async function Gym() {
  const ctx = await getContext(), [d, hidden, library, sets] = await Promise.all([coachData(ctx), hiddenInsights(ctx.profileId), exerciseLibrary(ctx.profileId), looseSets(ctx.profileId)]), p = gymPlan(d, analyse(d).filter((i) => !hidden.has(i.key)), looseExercises(sets, ctx.today));
  const next = nextUp(d, ctx.weekGoal);
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Naar de gym" sub={next.key === "gym" ? `Volgende. ${next.reason}.` : undefined} />
      {p.first && <div className="mb-4"><TipLine t={p.first} /></div>}
      <GymTabs
        strength={<>
        <p data-testid="uitleg" className="mb-4 text-fg-2">{p.how}</p>
        {p.machines.length ? <Rows>{p.machines.map((m) => <MachineRow key={m.id} m={m} />)}</Rows> : <Empty title="Nog geen apparaten" text="Na een krachttraining met sets staat hier per apparaat wat je kunt aanpassen." />}
        <LooseSets today={ctx.today} extras={p.extras} last={lastSets(d.lifts)} library={library} />
        {p.strength.length > 0 && <div className="mt-4"><TipList tips={p.strength} /></div>}
        </>}
        cardio={p.cardio.map((t) => (t.key === "ride_blocks" ? <BlockTimer key={t.key} tip={t} /> : <EasyRide key={t.key} t={t} />))}
      />
    </div>
  );
}
