import { inflateRawSync } from "node:zlib";

/** Haalt het FIT-bestand uit de zip die Garmin geeft. Via de inhoudsopgave achterin, want de grootte vooraan kan ontbreken. */
export function unzip(b) {
  if (b.readUInt32LE(0) !== 0x04034b50) return b;
  let end = b.length - 22;
  while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("zip");
  for (let p = b.readUInt32LE(end + 16), n = b.readUInt16LE(end + 10); n > 0; n--) {
    const how = b.readUInt16LE(p + 10), size = b.readUInt32LE(p + 20), name = b.readUInt16LE(p + 28), at = b.readUInt32LE(p + 42);
    if (b.toString("utf8", p + 46, p + 46 + name).toLowerCase().endsWith(".fit")) {
      const from = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28), data = b.subarray(from, from + size);
      return how === 8 ? inflateRawSync(data) : data;
    }
    p += 46 + name + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  throw new Error("geen FIT in de zip");
}

/** De ruwe berichten: per soort een lijst met de gehele getallen per veldnummer. Tekst, lijsten en lege waarden vallen weg. */
function* messages(b) {
  if (b.toString("latin1", 8, 12) !== ".FIT") throw new Error("geen FIT");
  const defs = new Map(), stop = Math.min(b.length, b[0] + b.readUInt32LE(4));
  let p = b[0], clock = 0;
  while (p < stop) {
    const h = b[p++], packed = h & 0x80, local = packed ? (h >> 5) & 3 : h & 15;
    if (!packed && h & 0x40) {
      const big = b[p + 1] === 1, num = big ? b.readUInt16BE(p + 2) : b.readUInt16LE(p + 2), fields = [];
      let n = b[p + 4]; p += 5;
      for (; n > 0; n--, p += 3) fields.push([b[p], b[p + 1], b[p + 2]]);
      let extra = 0;
      if (h & 0x20) { let k = b[p++]; for (; k > 0; k--, p += 3) extra += b[p + 1]; }
      defs.set(local, { big, num, fields, extra });
      continue;
    }
    const d = defs.get(local);
    if (!d) throw new Error("onbekend bericht");
    const v = {};
    for (const [id, size, type] of d.fields) {
      const base = type & 31, signed = [1, 3, 5].includes(base);
      if ([0, 1, 2, 3, 4, 5, 6, 10, 11, 12].includes(base) && [1, 2, 4].includes(size)) {
        const x = signed ? (d.big ? b.readIntBE(p, size) : b.readIntLE(p, size)) : d.big ? b.readUIntBE(p, size) : b.readUIntLE(p, size);
        if (x !== 2 ** (size * 8 - (signed ? 1 : 0)) - 1) v[id] = x;
      }
      p += size;
    }
    p += d.extra;
    if (packed) { const t = h & 31; clock += (t - (clock & 31) + 32) % 32; v[253] = clock; } else if (v[253] !== undefined) clock = v[253];
    yield [d.num, v];
  }
}

/**
 * Hoe goed de gps was: seconden zonder plek en het aantal onmogelijke sprongen. Null als er geen enkele plek is, zoals op een
 * loopband. Zonder plek schat het horloge de afstand uit je passen.
 */
function quality(places, moving, begin, end, meters) {
  if (places.length < 2) return null;
  const scale = (180 / 2 ** 31) * 111_320, wide = Math.cos((places[0].lat * 180) / 2 ** 31 * (Math.PI / 180)), limit = Math.max(6.5, (3 * meters) / Math.max(1, moving(end) - moving(begin)));
  let missing = moving(places[0].t) - moving(begin), jumps = 0;
  for (let i = 1; i < places.length; i++) {
    const a = places[i - 1], z = places[i], s = moving(z.t) - moving(a.t);
    if (s > 30) missing += s;
    if (s > 0 && Math.hypot((z.lat - a.lat) * scale, (z.lon - a.lon) * scale * wide) / s > limit) jumps++;
  }
  return { missing: Math.round(missing + Math.max(0, moving(end) - moving(places.at(-1).t))), jumps };
}

/** Hoeveel seconden elke hartslag voorkwam, zonder pauzes. `seconds[0]` hoort bij `from`. Zo is elke grens later precies na te rekenen. */
function spread(pulse, moving) {
  const by = new Map();
  for (let i = 1; i < pulse.length; i++) { const s = Math.min(30, moving(pulse[i].t) - moving(pulse[i - 1].t)), hr = pulse[i - 1].hr; if (s > 0 && hr >= 25 && hr <= 250) by.set(hr, (by.get(hr) ?? 0) + s); }
  if (!by.size) return null;
  const from = Math.min(...by.keys());
  return { from, seconds: Array.from({ length: Math.max(...by.keys()) - from + 1 }, (_, i) => by.get(from + i) ?? 0) };
}

const RECORD = 20, EVENT = 21, VO2 = 140;
/** Tempo en hartslag per kilometer zonder pauzes, de tijd per hartslag, en de VO2 max met decimalen. Dat laatste veld is niet officieel beschreven. */
export function readFit(b) {
  const points = [], gaps = [], places = [], pulse = [];
  let begin = null, end = null;
  let stopped = null, vo2 = null;
  for (const [num, v] of messages(b)) {
    if (num === RECORD && v[253] !== undefined) { begin ??= v[253]; end = v[253]; if (v[0] !== undefined && v[1] !== undefined) places.push({ t: v[253], lat: v[0], lon: v[1] }); if (v[3]) pulse.push({ t: v[253], hr: v[3] }); }
    if (num === RECORD && v[253] !== undefined && v[5] !== undefined) points.push({ t: v[253], d: v[5] / 100, hr: v[3] });
    else if (num === EVENT && v[0] === 0) { if (v[1] === 0) { if (stopped !== null) gaps.push([stopped, v[253]]); stopped = null; } else if ([1, 4].includes(v[1])) stopped ??= v[253]; }
    else if (num === VO2 && v[7] > 0) { const x = (v[7] * 3.5) / 65536; if (x >= 10 && x < 100) vo2 = Math.round(x * 10) / 10; }
  }
  const moving = (t) => t - gaps.reduce((n, [a, z]) => n + Math.max(0, Math.min(t, z) - a), 0), splits = [];
  let mark = 0, from = points.length ? moving(points[0].t) : 0, hrs = [];
  const push = (km, to) => { splits.push({ km, seconds: Math.round(to - from), ...(hrs.length && { hr: Math.round(hrs.reduce((a, x) => a + x, 0) / hrs.length) }) }); from = to; hrs = []; };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], z = points[i], ta = moving(a.t), tz = moving(z.t);
    while (z.d >= mark + 1000) { push(1, ta + (z.d > a.d ? (mark + 1000 - a.d) / (z.d - a.d) : 1) * (tz - ta)); mark += 1000; }
    if (z.hr) hrs.push(z.hr);
  }
  const last = points.at(-1);
  if (last && last.d - mark >= 100) push(Math.round((last.d - mark) / 10) / 100, moving(last.t));
  return { splits, vo2, gps: quality(places, moving, begin, end, last?.d ?? 0), beats: spread(pulse, moving) };
}
