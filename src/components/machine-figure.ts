/**
 * Eigen tekeningen van krachtapparaten, van opzij, met een poppetje dat beweegt. Alles is een lijn door een paar
 * punten, zodat één beschrijving zowel het stilstaande plaatje als de beweging geeft. Houding en rollen volgen de
 * gebruiksaanwijzing van EGYM, de tekeningen zelf zijn van Movara.
 */
type P = readonly [number, number];
export type Part = { d: string; w: number; kind: "frame" | "pad" | "move" | "body" };
export type Frame = Part[];

const rad = (deg: number) => (deg * Math.PI) / 180, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 graden is naar rechts, 90 omlaag. */
const from = (p: P, deg: number, n: number): P => [p[0] + Math.cos(rad(deg)) * n, p[1] + Math.sin(rad(deg)) * n];
const between = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
/** Het gewricht tussen twee botten: elleboog of knie. `side` kiest aan welke kant het buigt. */
function joint(a: P, b: P, l1: number, l2: number, side: 1 | -1): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), k = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  return from(a, (Math.atan2(dy, dx) * 180) / Math.PI + (side * k * 180) / Math.PI, l1);
}
const line = (...p: P[]) => p.map((x, i) => `${i ? "L" : "M"}${x[0].toFixed(1)} ${x[1].toFixed(1)}`).join("");
const dot = (p: P) => line(p, [p[0] + 0.1, p[1]]);

const TORSO = 42, THIGH = 36, SHIN = 35, UPPER = 24, FORE = 23, FLOOR = 150;
const frame = (w: number, ...p: P[]): Part => ({ d: line(...p), w, kind: "frame" }), pad = (w: number, ...p: P[]): Part => ({ d: line(...p), w, kind: "pad" }), move = (w: number, ...p: P[]): Part => ({ d: p.length === 1 ? dot(p[0]) : line(...p), w, kind: "move" });

type Body = { hip: P; torso: number; hand: P; elbow?: 1 | -1; ankle: P; foot?: number; knee?: P };
function body({ hip, torso, hand, elbow = 1, ankle, foot = 0, knee = joint(hip, ankle, THIGH, SHIN, -1) }: Body) {
  const shoulder = from(hip, torso, TORSO), el = joint(shoulder, hand, UPPER, FORE, elbow), part = (w: number, ...p: P[]): Part => ({ d: line(...p), w, kind: "body" });
  const parts = [part(11, hip, knee), part(9, knee, ankle), part(7, ankle, from(ankle, foot, 11)), part(17, hip, between(hip, shoulder, 0.92)), { d: dot(from(shoulder, torso + 4, 18)), w: 19, kind: "body" } as Part, part(7, shoulder, el, hand)];
  // De voorste arm apart, zodat een rol tussen je borst en je arm past.
  return { knee, parts, trunk: parts.slice(0, -1), arm: parts.slice(-1) };
}

const floor = frame(4, [18, FLOOR + 5], [186, FLOOR + 5]);
/** Zitting op een poot, met of zonder rugleuning. */
const seat = (hip: P, back?: number): Part[] => [frame(7, [hip[0] - 2, hip[1] + 16], [hip[0] - 2, FLOOR + 3]), pad(8, [hip[0] - 12, hip[1] + 13], [hip[0] + 18, hip[1] + 13]), ...(back === undefined ? [] : [pad(8, from([hip[0] - 14, hip[1] + 2], back, 2), from([hip[0] - 14, hip[1] + 2], back, 50))])];
/** De kast waar de weerstand in zit. */
const tower = (x: number, top = 40): Part => frame(17, [x, top], [x, FLOOR - 5]);
const screen = (x: number, y: number): Part[] => [frame(4, [x, y], [x + 6, FLOOR + 3]), frame(6, [x - 3, y - 9], [x + 1, y + 9])];

/** Het kleine plaatje: alleen iemand, de zitting en het deel dat beweegt, vierkant om het lichaam heen. */
export function small(slug: string): { parts: Frame; box: string } {
  const parts = FIGURES[slug].draw(1).filter((p) => p.kind !== "frame"), x = parts.filter((p) => p.kind === "body").flatMap((p) => [...p.d.matchAll(/[ML](-?[\d.]+)/g)].map((m) => +m[1]));
  // Wie staat is langer dan wie zit.
  const stands = parts.some((p) => p.kind === "body") && !parts.some((p) => p.kind === "pad"), size = stands ? 148 : 136;
  return { parts, box: `${((Math.min(...x) + Math.max(...x)) / 2 - size / 2).toFixed(0)} ${stands ? 8 : 16} ${size} ${size}` };
}

type Draw = (t: number) => Frame;
const flat = (hip: P): P => [hip[0] + 34, FLOOR - 5];

export const FIGURES: Record<string, { name: string; sit: string; go: string; draw: Draw }> = {
  "leg-extension": {
    name: "Leg extension", sit: "Ga met je billen tegen de rugleuning zitten. De rol ligt voor op je scheen, net boven je enkel.", go: "Strek je benen tot ze recht zijn en laat ze rustig terugzakken.",
    draw: (t) => { const hip: P = [72, 98], knee = from(hip, -3, THIGH), a = mix(98, 6, t), ankle = from(knee, a, SHIN), b = body({ hip, torso: -98, hand: [82, 106], ankle, knee, foot: a - 80 }), roll = from(from(knee, a, SHIN - 6), a - 90, 10);
      return [floor, tower(36, 62), ...seat(hip, -98), ...b.parts, move(5, knee, from(knee, a - 14, SHIN - 4)), move(12, roll)]; },
  },
  "seated-leg-curl": {
    name: "Leg curl", sit: "Ga met je billen tegen de rugleuning zitten. Je kuiten liggen op de onderste rol, het bovenste kussen drukt op je dijen.", go: "Trek je onderbenen naar beneden en naar achteren en laat ze rustig terugkomen.",
    draw: (t) => { const hip: P = [72, 98], knee = from(hip, -3, THIGH), a = mix(6, 104, t), ankle = from(knee, a, SHIN), b = body({ hip, torso: -98, hand: [82, 106], ankle, knee, foot: a - 85 }), roll = from(from(knee, a, SHIN - 5), a + 90, 10);
      return [floor, tower(36, 62), ...seat(hip, -98), frame(5, [100, 62], [100, 84]), move(5, from(knee, a + 90, 3), roll), ...b.parts, pad(10, [90, 87], [106, 86]), move(12, roll)]; },
  },
  "leg-press": {
    name: "Leg press", sit: "Zit met je rug helemaal tegen de leuning en zet je voeten op heupbreedte plat op de plaat.", go: "Duw de plaat weg tot je benen bijna recht zijn. Laat je knieën niet op slot gaan.",
    draw: (t) => { const hip: P = [62, 108], ankle: P = [mix(96, 128, t), 98], b = body({ hip, torso: -112, hand: [72, 118], ankle, foot: -88 }), x = ankle[0] + 7;
      return [floor, tower(172, 58), ...seat(hip, -112), frame(5, [70, 146], [164, 146]), ...b.parts, move(5, [x + 3, 100], [x + 3, 142]), move(8, [x, 78], [x, 108])]; },
  },
  "commit-abdominal-crunch": {
    name: "Abdominal crunch", sit: "Zit rechtop met je voeten plat. De rol ligt net onder je schouders, je onderarmen rusten erop.", go: "Buig je bovenlichaam naar voren en omlaag en kom rustig terug.",
    draw: (t) => { const hip: P = [76, 104], a = mix(-88, -48, t), sh = from(hip, a, TORSO), roll = from(from(hip, a, TORSO - 11), a + 90, 18), hand = from(from(sh, a + 90, 31), a, -5), b = body({ hip, torso: a, hand, ankle: flat(hip) });
      return [floor, tower(38, 60), ...seat(hip), frame(5, [46, 112], [hip[0], 112]), move(5, [hip[0] + 4, 110], from(hip, a + 32, 24), roll), ...b.trunk, move(17, roll), ...b.arm, ...screen(166, 66)]; },
  },
  "commit-back-extension": {
    name: "Back extension", sit: "Zit met je billen tegen de leuning en je voeten op de voetenplaat. De rol ligt tussen je schouderbladen.", go: "Begin voorovergebogen en duw de rol naar achteren tot je rechtop zit.",
    draw: (t) => { const hip: P = [84, 102], a = mix(-46, -96, t), roll = from(from(hip, a, TORSO - 9), a - 90, 16), b = body({ hip, torso: a, hand: [104, 104], ankle: [127, 134], foot: -28 });
      return [floor, tower(44, 74), ...seat(hip), pad(8, [71, 88], [71, 104]), frame(5, [128, 152], [132, 143]), pad(6, [120, 147], [145, 134]), frame(4, [104, 107], [104, 116]), move(5, [68, 108], from(hip, a - 34, 26), roll), move(13, roll), ...b.parts]; },
  },
  "chest-press-machine": {
    name: "Chest press", sit: "Zit rechtop met je schouders tegen de leuning. De handgrepen zitten tussen borst- en schouderhoogte.", go: "Duw de handgrepen naar voren tot je armen bijna recht zijn.",
    draw: (t) => { const hip: P = [70, 104], hand: P = [mix(88, 113, t), 70], b = body({ hip, torso: -94, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(36, 34), ...seat(hip, -94), frame(6, [36, 32], [92, 32]), ...b.parts, move(5, [92, 32], [hand[0] + 5, 52], hand), move(8, [hand[0], 64], [hand[0], 76]), ...screen(162, 64)]; },
  },
  "commit-seated-row": {
    name: "Seated row", sit: "Zit rechtop met je borst tegen het kussen. Stel de zitting zo in dat je onderarmen recht naar voren wijzen.", go: "Trek de handgrepen naar je toe en breng je schouderbladen naar elkaar.",
    draw: (t) => { const hip: P = [66, 104], hand: P = [mix(112, 84, t), 74], b = body({ hip, torso: -88, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(168, 46), ...seat(hip), frame(5, [90, 90], [90, 148]), pad(9, [81, 70], [81, 92]), ...b.parts, move(5, [150, 134], [mix(138, 122, t), 100], hand), move(8, [hand[0], 70], [hand[0], 82])]; },
  },
  "lat-pulldown": {
    name: "Lat pulldown", sit: "Ga zo ver mogelijk naar voren zitten met het kussen stevig op je dijen.", go: "Trek de stang omlaag tot ongeveer je kin en laat hem rustig weer omhoog gaan.",
    draw: (t) => { const hip: P = [70, 104], hand: P = [mix(86, 98, t), mix(20, 56, t)], b = body({ hip, torso: -90, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(164, 22), ...seat(hip), frame(5, [164, 93], [100, 93]), pad(10, [87, 93], [103, 95]), ...b.parts, move(5, [160, 30], hand), move(8, [hand[0] - 7, hand[1] - 2], [hand[0] + 7, hand[1] + 1])]; },
  },
  "shoulder-press-machine": {
    name: "Shoulder press", sit: "Zit met je rug recht tegen de leuning. De handgrepen beginnen op ooghoogte.", go: "Duw de handgrepen omhoog tot je armen bijna recht zijn.",
    draw: (t) => { const hip: P = [72, 106], hand: P = [mix(97, 84, t), mix(50, 20, t)], b = body({ hip, torso: -93, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(36, 48), ...seat(hip, -93), move(5, [40, 62], [mix(62, 58, t), mix(44, 22, t)], hand), ...b.parts, move(8, [hand[0] - 6, hand[1]], [hand[0] + 6, hand[1]]), ...screen(162, 64)]; },
  },
  "commit-triceps-press": {
    name: "Triceps press", sit: "Ga zo ver mogelijk naar voren zitten met het kussen stevig op je dijen. Leun een klein beetje voorover.", go: "Duw de handgrepen omlaag tot je armen bijna recht zijn.",
    draw: (t) => { const hip: P = [70, 104], hand: P = [mix(88, 84, t), mix(78, 104, t)], b = body({ hip, torso: -82, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(36, 60), ...seat(hip), frame(5, [118, 92], [118, 148]), pad(10, [90, 93], [112, 96]), move(5, [40, 72], [66, mix(76, 98, t)], hand), ...b.parts, move(8, [hand[0] - 6, hand[1]], [hand[0] + 6, hand[1]]), ...screen(162, 64)]; },
  },
  "commit-biceps-curl": {
    name: "Biceps curl", sit: "Leun naar voren zodat je bovenarmen op het kussen rusten. Je ellebogen zitten op de hoogte van het draaipunt.", go: "Buig je armen omhoog en laat ze rustig weer zakken, met je armen op het kussen.",
    draw: (t) => { const hip: P = [66, 104], sh = from(hip, -80, TORSO), el = from(sh, 38, UPPER), a = mix(32, -88, t), hand = from(el, a, FORE - 0.5), b = body({ hip, torso: -80, hand, elbow: 1, ankle: flat(hip) });
      return [floor, tower(162, 52), ...seat(hip), frame(5, [100, 92], [100, 148]), pad(9, from(sh, 62, 14), from(from(sh, 62, 14), 38, 19)), ...b.parts, move(5, el, hand), move(9, hand)]; },
  },
  "dumbbell-shoulder-press": {
    name: "Shoulder press met dumbbells", sit: "Zit met je rug recht tegen de leuning en houd de dumbbells op oorhoogte.", go: "Duw ze omhoog tot je armen bijna recht zijn en laat ze rustig weer zakken.",
    draw: (t) => { const hip: P = [90, 106], hand: P = [mix(114, 101, t), mix(50, 20, t)], b = body({ hip, torso: -93, hand, elbow: 1, ankle: flat(hip) });
      return [floor, ...seat(hip, -93), ...b.parts, move(5, [hand[0] - 9, hand[1]], [hand[0] + 9, hand[1]]), move(11, [hand[0] - 9, hand[1]]), move(11, [hand[0] + 9, hand[1]])]; },
  },
  "dumbbell-curl": {
    name: "Biceps curl met dumbbells", sit: "Sta rechtop met je armen langs je lichaam en je handpalmen naar voren.", go: "Buig je armen omhoog en laat ze rustig weer zakken. Houd je ellebogen naast je lichaam.",
    draw: (t) => { const hip: P = [96, 80], el: P = [100, 63], hand = from(el, mix(78, -62, t), FORE - 0.5), b = body({ hip, torso: -90, hand, elbow: 1, ankle: [96, 145], knee: [98, 113] });
      return [floor, ...b.parts, move(5, [hand[0] - 9, hand[1]], [hand[0] + 9, hand[1]]), move(11, [hand[0] - 9, hand[1]]), move(11, [hand[0] + 9, hand[1]])]; },
  },
  "dumbbell-triceps-extension": {
    name: "Overhead triceps extension", sit: "Zit rechtop en houd één dumbbell met twee handen boven je hoofd.", go: "Laat hem achter je hoofd zakken en strek je armen weer. Houd je ellebogen naar voren.",
    draw: (t) => { const hip: P = [90, 114], sh = from(hip, -90, TORSO), el = from(sh, mix(-72, -80, t), UPPER), hand = from(el, mix(152, 264, t), FORE - 0.5), b = body({ hip, torso: -90, hand, elbow: 1, ankle: flat(hip) });
      return [floor, ...seat(hip, -93), move(5, [hand[0] - 9, hand[1]], [hand[0] + 9, hand[1]]), move(11, [hand[0] - 9, hand[1]]), move(11, [hand[0] + 9, hand[1]]), ...b.parts]; },
  },
  "triceps-pushdown": {
    name: "Triceps pushdown", sit: "Sta voor de kabel met je ellebogen naast je lichaam en pak de stang vast.", go: "Duw de stang omlaag tot je armen bijna recht zijn en laat hem rustig weer omhoog komen.",
    draw: (t) => { const hip: P = [84, 80], el: P = [90, 63], hand = from(el, mix(-28, 72, t), FORE - 0.5), b = body({ hip, torso: -86, hand, elbow: 1, ankle: [84, 145], knee: [86, 113] });
      return [floor, tower(160, 18), frame(5, [160, 14], [120, 14]), ...b.parts, move(3, [120, 16], hand), move(8, [hand[0] - 6, hand[1]], [hand[0] + 6, hand[1]])]; },
  },
};
