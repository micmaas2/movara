import { describe, expect, it } from "vitest";
import type { CoachData, Insight } from "@/lib/domain/insights";
import { gymPlan, runPlan } from "@/lib/domain/plan";
import type { ActivityRow, LiftSession } from "@/lib/domain/types";

const today = "2026-12-28";
const lift = (slug: string, date: string, weightKg: number, reps: number[]) => ({ activityId: date, workoutId: date, exerciseId: slug, exerciseSlug: slug, exerciseName: `${slug} (machine)`, date, primary: ["back"], secondary: [], repMin: null, repMax: null, incrementKg: 0, sets: reps.map((r) => ({ weightKg, reps: r, rir: null, isWarmup: false })) }) as unknown as LiftSession;
const act = (category: ActivityRow["category"], date: string, min: number, kmh = 0) => ({ id: category + date, category, date, startedAt: `${date}T10:00:00Z`, durationS: min * 60, distanceM: kmh ? (kmh / 3.6) * min * 60 : null, avgHr: null }) as ActivityRow;
const data = (o: Partial<CoachData>): CoachData => ({ today, goal: "muscle", activities: [], lifts: [], tests: [], protein: [], proteinGoal: 150, weights: [], sleep: [], recovery: [], ...o });
const test = (slug: string, date: string, kg: number) => ({ exerciseId: slug, exerciseSlug: slug, exerciseName: slug, date, kg });

describe("overzicht voor de sportschool", () => {
  const d = "2026-12-26", lifts = [
    lift("lat", d, 81, [6]), lift("row", d, 60, [10]), lift("ab", d, 67, [10]), lift("chest", d, 47, [10]),
    ...["2026-12-10", "2026-12-17", "2026-12-24"].map((x) => lift("curl", x, 42, [12])), lift("leg press", d, 100, [12, 10, 6]),
  ], tests = [test("chest", "2026-09-25", 85), test("chest", "2026-12-19", 79)];
  it("geeft per apparaat één advies", () => {
    const p = gymPlan(data({ lifts, tests }));
    expect(p.machines.map((m) => [m.name, m.move])).toEqual([["Ab", "same"], ["Chest", "more_sets"], ["Curl", "heavier"], ["Lat", "lighter"], ["Leg press", "fewer_sets"], ["Row", "same"]]);
    const now = (name: string) => p.machines.find((m) => m.name === name)!.now;
    expect(now("Lat")).toContain("in plaats van 81 kg"); expect(now("Chest")).toBe("2 sets van 10 met 47 kg"); expect(now("Leg press")).toBe("2 sets met 100 kg"); expect(now("Ab")).toBe("1 set van 10 met 67 kg");
  });
  it("zegt hoeveel rondes, zonder dat de apparaten iets anders zeggen", () => {
    const round = ["chest-press-machine", "leg-extension", "commit-seated-row", "leg-press", "commit-abdominal-crunch", "lat-pulldown"], on = (n: number, sets: number) => { const x = new Date(Date.UTC(2026, 11, 28 - n)).toISOString().slice(0, 10); return round.map((s) => lift(s, x, 60, Array(sets).fill(10))); };
    const get = (...l: LiftSession[][]) => gymPlan(data({ lifts: l.flat() })).rounds, one = [on(4, 1), on(9, 1), on(12, 1)];
    expect(get(...one)).toEqual({ n: 2, why: "Je deed de laatste tijd meestal 1 ronde. Een tweede geeft je spieren meer om van te groeien." }); expect(get(on(1, 2), ...one)?.n).toBe(1); expect(get(on(25, 2))?.n).toBe(1);
    expect(get(on(3, 2), on(7, 2), on(12, 2), on(18, 2))?.n).toBe(3); expect(get(on(3, 2), on(7, 2), on(12, 1), on(18, 2))?.n).toBe(2); expect(get(on(0, 1), ...one)).toMatchObject({ n: 2, why: expect.stringContaining("Vandaag deed je al 1 ronde") }); expect(get()).toBeNull();
    const weak = gymPlan(data({ lifts: one.flat(), tests: [test("leg-press", "2026-09-25", 85), test("leg-press", "2026-12-19", 79)] })); expect(weak.machines.some((m) => m.move === "more_sets")).toBe(false); expect(weak.machines[0].now).toBe("10 herhalingen met 60 kg");
    expect(gymPlan(data({ lifts: one.flat(), sleep: [{ date: today, minutes: 300, quality: null }] })).rounds?.n).toBe(1);
  });
  it("houdt de volgorde van het rondje aan, ook voor wat je een tijd oversloeg", () => {
    const round = ["chest-press-machine", "leg-extension", "commit-seated-row", "leg-press", "commit-abdominal-crunch", "lat-pulldown", "seated-leg-curl", "commit-back-extension"];
    const p = gymPlan(data({ lifts: ["adductor", ...round.slice(1).reverse()].map((s) => lift(s, d, 60, [10])).concat(lift(round[0], "2026-11-20", 40, [10]), lift("biceps", "2026-11-20", 20, [10])) }));
    expect(p.machines.map((m) => m.id)).toEqual([...round, "adductor"]); expect(p.machines[0].why).toContain("al 5 weken niet");
  });
  it("raadt niets zwaarders of extra's aan na een korte nacht", () => {
    const p = gymPlan(data({ lifts, tests, sleep: [{ date: today, minutes: 300 }] as CoachData["sleep"] }));
    expect(p.first?.key).toBe("tired"); expect(new Set(p.machines.map((m) => m.move))).toEqual(new Set(["lighter", "same"])); expect(p.cardio.map((t) => t.key)).toEqual(["ride_easy"]);
  });
  it("heeft zonder gegevens geen apparaten, wel iets voor cardio", () => { const p = gymPlan(data({})); expect(p.machines).toEqual([]); expect(p.cardio.map((t) => t.key)).toEqual(["ride_blocks"]); });
});

describe("overzicht voor het hardlopen", () => {
  it("houdt de loop rustig en bewaart de rest", () => {
    const p = runPlan(data({ activities: ["2026-12-26", "2026-12-23", "2026-12-19", "2026-12-15"].map((x) => act("run", x, 30, 10)) }));
    expect(p.today).toMatchObject({ key: "run_easier", title: "Loop 30 tot 45 minuten rustig" }); expect(p.later.map((t) => t.key)).toContain("run_harder"); expect(p.later.map((t) => t.key)).not.toContain("run_easier"); expect(p.last).toEqual({ date: "2026-12-26", text: "5 km, 6:00 per kilometer" });
  });
  it("begint rustig zonder eerdere loop, en houdt het licht als je herstel daarom vraagt", () => {
    expect(runPlan(data({})).today.key).toBe("run_start");
    const p = runPlan(data({ activities: ["2026-12-26", "2026-12-23", "2026-12-19"].map((x) => act("run", x, 30, 10)), sleep: [{ date: today, minutes: 300 }] as CoachData["sleep"] }), [] as Insight[]);
    expect(p.today.key).toBe("run_easier"); expect(p.later).toEqual([]);
  });
});
