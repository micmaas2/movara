import { describe, expect, it } from "vitest";
import { FIGURES } from "@/components/machine-figure";

describe("tekeningen van apparaten", () => {
  it("kent elk apparaat van de EGYM-ronde en blijft in elke stand binnen beeld", () => {
    expect(Object.keys(FIGURES)).toEqual(expect.arrayContaining(["leg-press", "leg-extension", "seated-leg-curl", "chest-press-machine", "lat-pulldown", "commit-seated-row", "commit-abdominal-crunch", "commit-back-extension"]));
    for (const [slug, f] of Object.entries(FIGURES)) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const parts = f.draw(t); expect(parts.length, slug).toBe(f.draw(0).length);
      for (const p of parts) for (const [, x, y] of p.d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) { expect(+x - p.w / 2, slug).toBeGreaterThanOrEqual(16); expect(+x + p.w / 2, slug).toBeLessThanOrEqual(188.5); expect(+y - p.w / 2, slug).toBeGreaterThanOrEqual(0); expect(+y + p.w / 2, slug).toBeLessThanOrEqual(160); }
      expect(parts.map((p) => p.d).join(""), slug).not.toContain("NaN");
    }
  });
});
