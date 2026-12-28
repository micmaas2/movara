import { expect, it } from "vitest";
import { moments } from "@/lib/domain/activity-stats";
import { looseExercises, type LooseSet } from "@/lib/domain/loose-sets";
import type { ActivityRow } from "@/lib/domain/types";

const today = "2026-12-28", set = (id: string, date: string, exerciseId: string, equipment: string, weightKg: number, reps = 10): LooseSet => ({ id, date, exerciseId, name: `${exerciseId} (machine)`, equipment, weightKg, reps });
it("zet per oefening de laatste set klaar, met de sets van vandaag", () => {
  const list = looseExercises([set("1", "2026-12-20", "Curl", "Dumbbells", 8), set("2", today, "Shoulder press", "Machine", 20), set("3", today, "Shoulder press", "Machine", 22, 8)], today);
  expect(list).toMatchObject([{ name: "Shoulder press", perHand: false, weightKg: 22, reps: 8, today: [{ id: "2" }, { id: "3" }] }, { name: "Curl", perHand: true, today: [] }]);
});
it("telt losse sets bij de krachttraining van die dag, ook uren later", () => {
  const act = (id: string, time: string, source: string, date = today) => ({ id, category: "strength", date, startedAt: `${date}T${time}Z`, durationS: 1800, source }) as ActivityRow;
  expect(moments([act("a", "09:00:00", "commit"), act("b", "15:00:00", "workout")]).map((r) => r.id)).toEqual(["a"]);
  expect(moments([act("b", "15:00:00", "workout")])).toHaveLength(1);
});
