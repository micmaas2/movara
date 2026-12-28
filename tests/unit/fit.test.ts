import { deflateRawSync } from "node:zlib";
import { expect, it } from "vitest";
import { readFit, unzip } from "../../data-repo/fit.mjs";

/** Klein FIT-bestand: elke seconde 4 m, met halverwege een pauze van 100 seconden. */
function fit() {
  const u32 = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return [...b]; }, def = (local: number, num: number, f: number[][]) => [0x40 | local, 0, 0, num, 0, f.length, ...f.flat()];
  const out = [...def(0, 20, [[253, 4, 0x86], [5, 4, 0x86], [3, 1, 2]]), ...def(1, 21, [[253, 4, 0x86], [0, 1, 0], [1, 1, 0]]), ...def(2, 140, [[7, 4, 0x86]]), 1, ...u32(1000), 0, 0];
  for (let i = 0; i <= 600; i++) {
    if (i === 301) out.push(1, ...u32(1300), 0, 4, 1, ...u32(1400), 0, 0);
    out.push(0, ...u32(1000 + i + (i > 300 ? 100 : 0)), ...u32(i * 400), i < 250 ? 140 : 160);
  }
  out.push(2, ...u32(Math.round((46.3 * 65536) / 3.5)));
  const head = Buffer.alloc(14); head[0] = 14; head.writeUInt32LE(out.length, 4); head.write(".FIT", 8, "latin1");
  return Buffer.concat([head, Buffer.from(out), Buffer.alloc(2)]);
}
/** Tien minuten naar het noorden. `at` geeft de meters, of null zonder plek. */
function track(at: (i: number) => number | null) {
  const u32 = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return [...b]; }, deg = (m: number) => Math.round((m / 111_320) * (2 ** 31 / 180));
  const out = [0x40, 0, 0, 20, 0, 4, 253, 4, 0x86, 0, 4, 0x85, 1, 4, 0x85, 5, 4, 0x86];
  for (let i = 0; i <= 600; i++) { const m = at(i); out.push(0, ...u32(1000 + i), ...u32(m === null ? 0x7fffffff : deg(m)), ...u32(m === null ? 0x7fffffff : 0), ...u32(i * 250)); }
  const head = Buffer.alloc(14); head[0] = 14; head.writeUInt32LE(out.length, 4); head.write(".FIT", 8, "latin1");
  return Buffer.concat([head, Buffer.from(out), Buffer.alloc(2)]);
}
it("meet hoe lang de gps ontbrak en hoe vaak hij versprong", () => {
  expect(readFit(track((i) => i * 2.5)).gps).toEqual({ missing: 0, jumps: 0 });
  expect(readFit(track((i) => (i < 200 ? null : i * 2.5))).gps).toEqual({ missing: 200, jumps: 0 });
  expect(readFit(track((i) => i * 2.5 + (i > 500 && i % 20 < 10 ? 60 : 0))).gps!.jumps).toBeGreaterThanOrEqual(9);
});
function zip(data: Buffer) {
  const z = deflateRawSync(data), name = Buffer.from("1_ACTIVITY.fit"), a = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22);
  a.writeUInt32LE(0x04034b50, 0); a.writeUInt16LE(8, 8); a.writeUInt16LE(name.length, 26);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt16LE(name.length, 28);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 10); e.writeUInt32LE(30 + name.length + z.length, 16);
  return Buffer.concat([a, name, z, c, name, e]);
}
it("leest kilometers zonder de pauze, hartslag en VO2 max uit het bestand van het horloge", () => {
  const { splits, vo2, gps, beats } = readFit(unzip(zip(fit())));
  // De pauze van 100 seconden telt niet mee.
  expect(beats).toMatchObject({ from: 140, seconds: { length: 21, 0: 250, 1: 0, 20: 350 } });
  expect(gps).toBeNull(); expect(vo2).toBe(46.3); expect(splits).toEqual([{ km: 1, seconds: 250, hr: 140 }, { km: 1, seconds: 250, hr: 160 }, { km: 0.4, seconds: 100, hr: 160 }]);
  expect(() => readFit(Buffer.from("dit is geen bestand van een horloge"))).toThrow();
});
