import { describe, expect, it } from "vitest";
import { blockAt, blockCues, blockPlan, nextText, planLength } from "@/lib/domain/blocks";

describe("korte blokken", () => {
  const plan = blockPlan(6);
  it("duurt 25 minuten met zes blokken en 31 met acht", () => { expect(planLength(plan) / 60).toBe(25); expect(planLength(blockPlan(8)) / 60).toBe(31); });
  it("weet waar je bent en hoe lang nog", () => {
    expect(blockAt(plan, 0)).toMatchObject({ now: { kind: "warm" }, left: 300 }); expect(blockAt(plan, 300)).toMatchObject({ now: { kind: "hard", block: 1 }, left: 60 }); expect(blockAt(plan, 359.5)?.left).toBe(1);
    expect(blockAt(plan, 360)).toMatchObject({ now: { kind: "easy", block: 1 }, next: { kind: "hard", block: 2 } }); expect(blockAt(plan, 1500)).toBeNull();
  });
  it("geeft een sein bij elke wissel van stand, niet bij het uitfietsen", () => {
    const c = blockCues(plan); expect(c.slice(0, 4)).toEqual([{ at: 297, sound: "tick" }, { at: 298, sound: "tick" }, { at: 299, sound: "tick" }, { at: 300, sound: "up" }]);
    expect(c.filter((x) => x.sound === "up")).toHaveLength(6); expect(c.filter((x) => x.sound === "down")).toHaveLength(6); expect(c.at(-1)).toEqual({ at: 1500, sound: "end" }); expect(c.some((x) => x.at === 1380)).toBe(false);
  });
  it("kondigt de wissel aan", () => { expect(nextText(plan[0], plan[1])).toBe("Zo zwaarder"); expect(nextText(plan[1], plan[2])).toBe("Zo lichter"); expect(nextText(plan[12], plan[13])).toBeNull(); });
});
