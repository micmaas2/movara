// src/db/reference/activity-types.ts
var ACTIVITY_TYPES = [
  { slug: "krachttraining", name: "Krachttraining", category: "strength", icon: "strength" },
  { slug: "fitness", name: "Fitness", category: "strength", icon: "strength" },
  { slug: "gewichtstraining", name: "Gewichtstraining", category: "strength", icon: "strength" },
  { slug: "thuisfitness", name: "Thuisfitness", category: "strength", icon: "home" },
  { slug: "hardlopen", name: "Hardlopen", category: "run", icon: "run", distance: true, elevation: true, pace: "min_km" },
  { slug: "trailrunning", name: "Trailrunning", category: "run", icon: "mountain", distance: true, elevation: true, pace: "min_km" },
  { slug: "wandelen", name: "Wandelen", category: "walk", icon: "walk", distance: true, elevation: true, pace: "km_h" },
  { slug: "lange-wandeling", name: "Lange wandeling", category: "walk", icon: "walk", distance: true, elevation: true, pace: "km_h" },
  { slug: "hiken", name: "Hiken", category: "walk", icon: "hike", distance: true, elevation: true, pace: "km_h" },
  { slug: "bergwandelen", name: "Bergwandelen", category: "walk", icon: "mountain", distance: true, elevation: true, pace: "km_h" },
  { slug: "dagelijkse-beweging", name: "Dagelijkse beweging", category: "walk", icon: "walk", distance: true, pace: "km_h", daily: true },
  { slug: "fietsen", name: "Fietsen", category: "ride", icon: "bike", distance: true, elevation: true, pace: "km_h" },
  { slug: "woon-werk-elektrisch", name: "Elektrisch naar werk", category: "ride", icon: "bike", distance: true, pace: "km_h", daily: true },
  { slug: "mountainbiken", name: "Mountainbiken", category: "ride", icon: "bike", distance: true, elevation: true, pace: "km_h" },
  { slug: "zwemmen", name: "Zwemmen", category: "swim", icon: "swim", distance: true, pace: "min_100m" },
  { slug: "voetbal", name: "Voetbal", category: "other", icon: "ball" },
  { slug: "tennis", name: "Tennis", category: "other", icon: "racket" },
  { slug: "padel", name: "Padel", category: "other", icon: "racket" },
  { slug: "basketbal", name: "Basketbal", category: "other", icon: "ball" },
  { slug: "hockey", name: "Hockey", category: "other", icon: "ball" },
  { slug: "yoga", name: "Yoga", category: "other", icon: "yoga" },
  { slug: "groepsles", name: "Groepsles", category: "other", icon: "group" },
  { slug: "overig", name: "Overige sport", category: "other", icon: "activity" }
];

// src/db/reference/exercises.ts
var RAW = `
bench-press|Bench press|Halterstang|c i2.5|chest|triceps,shoulders|dumbbell-bench-press,chest-press-machine,push-up|Lig met je ogen onder de stang, voeten plat op de vloer en schouderbladen naar achteren getrokken.;Laat de stang gecontroleerd zakken tot midden op je borst, ellebogen op ongeveer 45 graden.;Druk omhoog tot je armen gestrekt zijn zonder je schouders naar voren te duwen.
incline-bench-press|Incline bench press|Halterstang|c i2.5|chest|shoulders,triceps|incline-dumbbell-press,landmine-press|Zet de bank op 30 tot 45 graden.;Laat de stang zakken naar de bovenkant van je borst.;Druk recht omhoog en houd je schouderbladen tegen de bank.
dumbbell-bench-press|Dumbbell bench press|Dumbbells|c i2|chest|triceps,shoulders|bench-press,chest-press-machine|Start met de dumbbells boven je borst, handpalmen naar voren.;Zak tot je bovenarmen net onder schouderhoogte zijn.;Druk omhoog en breng de dumbbells licht naar elkaar toe.
incline-dumbbell-press|Incline dumbbell press|Dumbbells|c i2|chest|shoulders,triceps|incline-bench-press,dumbbell-bench-press|Zet de bank op ongeveer 30 graden.;Laat de dumbbells zakken tot naast je bovenborst.;Druk omhoog zonder je onderrug hol te trekken.
chest-press-machine|Chest press (machine)|Machine|c i5|chest|triceps,shoulders|bench-press,dumbbell-bench-press|Stel de zitting zo in dat de handvatten op borsthoogte staan.;Druk uit zonder je ellebogen op slot te zetten.;Kom rustig terug tot je rek voelt op je borst.
cable-fly|Cable fly|Kabel|i2.5|chest|shoulders|pec-deck,dumbbell-bench-press|Zet de katrollen op schouderhoogte en stap naar voren.;Breng je handen in een boog voor je borst samen, ellebogen licht gebogen.;Laat langzaam terugkomen tot je rek voelt.
pec-deck|Pec deck|Machine|i5|chest|shoulders|cable-fly|Zit met je rug vlak tegen de leuning.;Breng de armen samen en knijp kort aan.;Kom in twee tot drie tellen terug.
push-up|Push-up|Lichaamsgewicht|c b i2.5|chest|triceps,shoulders,abs|bench-press,dips|Handen iets breder dan je schouders, lichaam in een rechte lijn.;Zak tot je borst net boven de vloer is.;Duw de vloer weg en houd je buik aangespannen.
dips|Dips|Lichaamsgewicht|c b i2.5|chest,triceps|shoulders|bench-press,triceps-pushdown|Start met gestrekte armen op de brug, romp licht naar voren.;Zak tot je bovenarmen ongeveer horizontaal zijn.;Duw jezelf op zonder te zwaaien.
overhead-press|Overhead press|Halterstang|c i2.5|shoulders|triceps,abs|dumbbell-shoulder-press,shoulder-press-machine|Stang op je sleutelbeen, handen net buiten je schouders, billen en buik aangespannen.;Druk de stang recht omhoog langs je gezicht.;Eindig met de stang boven het midden van je voeten.
dumbbell-shoulder-press|Dumbbell shoulder press|Dumbbells|c i2|shoulders|triceps|overhead-press,shoulder-press-machine|Zit rechtop met de dumbbells op schouderhoogte.;Druk omhoog tot je armen bijna gestrekt zijn.;Zak gecontroleerd tot oorhoogte.
shoulder-press-machine|Shoulder press (machine)|Machine|c i5|shoulders|triceps|dumbbell-shoulder-press,overhead-press|Stel de zitting in zodat de handvatten op schouderhoogte beginnen.;Druk omhoog met je rug tegen de leuning.;Laat rustig zakken.
landmine-press|Landmine press|Halterstang|c i2.5|shoulders|chest,triceps,abs|incline-bench-press,overhead-press|Houd het uiteinde van de stang met één of twee handen voor je schouder.;Druk schuin naar voren en omhoog.;Laat gecontroleerd terugkomen.
lateral-raise|Lateral raise|Dumbbells|i1|shoulders||cable-lateral-raise|Sta rechtop met een lichte buiging in je ellebogen.;Hef je armen zijwaarts tot schouderhoogte.;Laat langzaam zakken zonder te zwaaien.
cable-lateral-raise|Cable lateral raise|Kabel|i1.25|shoulders||lateral-raise|Zet de katrol laag en pak hem met de verste hand.;Hef zijwaarts tot schouderhoogte.;Houd spanning op de kabel tijdens het zakken.
reverse-fly|Reverse fly|Dumbbells|i1|shoulders|back|face-pull|Buig voorover met een rechte rug.;Hef je armen zijwaarts met je pinken omhoog.;Laat rustig zakken.
face-pull|Face pull|Kabel|i2.5|shoulders|back|reverse-fly|Zet de katrol op ooghoogte met een touw.;Trek naar je gezicht en draai je handen naar buiten.;Kom gecontroleerd terug.
deadlift|Deadlift|Halterstang|c i5|lower_back,hamstrings,glutes|quads,back|trap-bar-deadlift,romanian-deadlift|Stang boven het midden van je voeten, heupen omlaag en rug recht.;Duw de vloer weg en houd de stang tegen je benen.;Strek heupen en knieën tegelijk, zak daarna gecontroleerd terug.
trap-bar-deadlift|Trap-bar deadlift|Trap bar|c i5|glutes,quads|hamstrings,lower_back,back|deadlift,back-squat|Ga midden in de bar staan en pak de handvatten.;Borst omhoog en duw de vloer weg.;Kom volledig rechtop en zak met een rechte rug.
barbell-row|Barbell row|Halterstang|c i2.5|back|biceps,lower_back|dumbbell-row,seated-cable-row|Buig voorover tot je romp bijna horizontaal is, rug recht.;Trek de stang naar je navel.;Laat zakken tot je armen gestrekt zijn.
dumbbell-row|Dumbbell row|Dumbbells|c i2|back|biceps|barbell-row,seated-cable-row|Steun met één hand en knie op een bank.;Trek de dumbbell naar je heup.;Laat zakken tot je rek voelt in je rug.
seated-cable-row|Seated cable row|Kabel|c i5|back|biceps|barbell-row,chest-supported-row|Zit rechtop met licht gebogen knieën.;Trek het handvat naar je buik en breng je schouderbladen samen.;Kom langzaam terug zonder voorover te vallen.
chest-supported-row|Chest-supported row|Machine|c i5|back|biceps,shoulders|seated-cable-row,barbell-row|Leun met je borst tegen de steun.;Trek je ellebogen langs je lichaam naar achteren.;Laat rustig uitrekken.
lat-pulldown|Lat pulldown|Kabel|c i5|back|biceps|pull-up,chin-up|Pak de stang iets breder dan je schouders.;Trek naar de bovenkant van je borst met je ellebogen omlaag.;Laat rustig omhoog komen tot je armen gestrekt zijn.
pull-up|Pull-up|Lichaamsgewicht|c b i2.5|back|biceps|lat-pulldown,chin-up|Hang met gestrekte armen, handpalmen van je af.;Trek tot je kin boven de stang is.;Zak volledig en gecontroleerd terug.
chin-up|Chin-up|Lichaamsgewicht|c b i2.5|back,biceps||pull-up,lat-pulldown|Hang met gestrekte armen, handpalmen naar je toe.;Trek je borst naar de stang.;Zak rustig terug.
straight-arm-pulldown|Straight-arm pulldown|Kabel|i2.5|back||lat-pulldown|Sta voor de kabel met bijna gestrekte armen.;Trek de stang in een boog naar je bovenbenen.;Laat terugkomen tot ooghoogte.
back-extension|Back extension|Lichaamsgewicht|b i2.5|lower_back|glutes,hamstrings|romanian-deadlift|Stel de steun net onder je heup in.;Zak met een rechte rug voorover.;Kom omhoog tot je lichaam één lijn vormt.
shrug|Shrug|Dumbbells|i2|back||deadlift|Houd de gewichten langs je lichaam.;Trek je schouders recht omhoog.;Houd kort vast en laat zakken.
barbell-curl|Barbell curl|Halterstang|i2.5|biceps||dumbbell-curl,cable-curl|Houd je ellebogen naast je lichaam.;Curl de stang omhoog zonder te zwaaien.;Laat in twee tot drie tellen zakken.
dumbbell-curl|Dumbbell curl|Dumbbells|i1|biceps||barbell-curl,hammer-curl|Start met gestrekte armen, handpalmen naar voren.;Curl omhoog en houd je bovenarm stil.;Laat volledig zakken.
incline-dumbbell-curl|Incline dumbbell curl|Dumbbells|i1|biceps||dumbbell-curl|Leun achterover op een bank van ongeveer 60 graden.;Laat je armen recht omlaag hangen en curl omhoog.;Zak tot je biceps volledig op rek staat.
hammer-curl|Hammer curl|Dumbbells|i1|biceps||dumbbell-curl|Houd de dumbbells met je duimen omhoog.;Curl omhoog zonder je polsen te draaien.;Laat rustig zakken.
cable-curl|Cable curl|Kabel|i2.5|biceps||barbell-curl|Zet de katrol laag en sta rechtop.;Curl omhoog met je ellebogen vast naast je.;Houd spanning tijdens het zakken.
triceps-pushdown|Triceps pushdown|Kabel|i2.5|triceps||overhead-triceps-extension,skull-crusher|Zet je ellebogen vast naast je lichaam.;Druk omlaag tot je armen gestrekt zijn.;Kom terug tot net boven 90 graden.
overhead-triceps-extension|Overhead triceps extension|Kabel|i2.5|triceps||triceps-pushdown,skull-crusher|Sta met je rug naar de kabel en je handen achter je hoofd.;Strek je armen naar voren en omhoog.;Laat terugkomen tot je rek voelt.
skull-crusher|Skull crusher|Halterstang|i2.5|triceps||overhead-triceps-extension,close-grip-bench-press|Lig met de stang boven je voorhoofd.;Buig alleen je ellebogen en laat zakken.;Strek weer uit zonder je bovenarmen te bewegen.
close-grip-bench-press|Close-grip bench press|Halterstang|c i2.5|triceps|chest,shoulders|skull-crusher,dips|Pak de stang op schouderbreedte.;Laat zakken met je ellebogen dicht langs je lichaam.;Druk omhoog tot je armen gestrekt zijn.
back-squat|Back squat|Halterstang|c i2.5|quads,glutes|hamstrings,abs|front-squat,leg-press,goblet-squat|Stang op je bovenrug, voeten op schouderbreedte.;Zak tussen je heupen tot minimaal horizontaal, knieën in lijn met je tenen.;Duw de vloer weg en houd je borst omhoog.
front-squat|Front squat|Halterstang|c i2.5|quads|glutes,abs|back-squat,goblet-squat|Stang op je voorste schouders met hoge ellebogen.;Zak recht omlaag met een rechte romp.;Kom omhoog zonder je ellebogen te laten zakken.
goblet-squat|Goblet squat|Dumbbells|c i2|quads|glutes,abs|back-squat,leg-press|Houd een dumbbell verticaal tegen je borst.;Zak tussen je knieën.;Kom omhoog via je hele voet.
leg-press|Leg press|Machine|c i10|quads|glutes,hamstrings|back-squat,hack-squat|Voeten op schouderbreedte op het platform.;Zak tot je knieën ongeveer 90 graden zijn, onderrug tegen de leuning.;Duw uit zonder je knieën op slot te zetten.
hack-squat|Hack squat|Machine|c i5|quads|glutes|leg-press,back-squat|Rug en schouders tegen de steun.;Zak diep met je hele voet op het platform.;Duw omhoog in een vloeiende beweging.
bulgarian-split-squat|Bulgarian split squat|Dumbbells|c i2|quads,glutes|hamstrings|walking-lunge,leg-press|Zet je achterste voet op een bank.;Zak recht omlaag tot je voorste bovenbeen horizontaal is.;Duw omhoog via je voorste voet.
walking-lunge|Walking lunge|Dumbbells|c i2|quads,glutes|hamstrings|bulgarian-split-squat|Stap ruim naar voren.;Zak tot je achterste knie bijna de vloer raakt.;Stap door naar de volgende herhaling.
leg-extension|Leg extension|Machine|i5|quads||leg-press|Stel de as gelijk met je knieën in.;Strek je benen en houd kort vast.;Laat langzaam zakken.
romanian-deadlift|Romanian deadlift|Halterstang|c i2.5|hamstrings,glutes|lower_back|lying-leg-curl,deadlift|Sta rechtop met een lichte buiging in je knieën.;Duw je heupen naar achteren en houd de stang dicht bij je benen.;Kom omhoog zodra je hamstrings volledig op rek staan.
lying-leg-curl|Lying leg curl|Machine|i5|hamstrings||seated-leg-curl,romanian-deadlift|Lig met je knieën net voorbij de rand.;Trek je hielen naar je billen.;Laat in drie tellen zakken.
seated-leg-curl|Seated leg curl|Machine|i5|hamstrings||lying-leg-curl|Zet de bovenste steun vast boven je knieën.;Buig je knieën zo ver mogelijk.;Kom rustig terug.
hip-thrust|Hip thrust|Halterstang|c i5|glutes|hamstrings|glute-bridge,romanian-deadlift|Bovenrug tegen een bank, stang op je heupen.;Duw je heupen omhoog tot je romp horizontaal is.;Knijp je billen aan en zak gecontroleerd.
glute-bridge|Glute bridge|Lichaamsgewicht|b i5|glutes|hamstrings|hip-thrust|Lig op je rug met gebogen knieën.;Duw je heupen omhoog via je hielen.;Houd kort vast en zak terug.
cable-kickback|Cable kickback|Kabel|i2.5|glutes|hamstrings|hip-thrust|Bevestig de enkelband en leun licht voorover.;Strek je been naar achteren zonder je rug hol te trekken.;Kom gecontroleerd terug.
hip-abduction|Hip abduction|Machine|i5|glutes||cable-kickback|Zit rechtop met de kussens tegen de buitenkant van je knieën.;Duw je knieën naar buiten.;Kom langzaam terug.
standing-calf-raise|Standing calf raise|Machine|i5|calves||seated-calf-raise|Zet de bal van je voet op de rand.;Kom zo hoog mogelijk op je tenen.;Zak tot je volledige rek voelt.
seated-calf-raise|Seated calf raise|Machine|i5|calves||standing-calf-raise|Zet de steun op je knieën.;Duw omhoog via de bal van je voet.;Zak langzaam tot volledige rek.
plank|Plank (seconden)|Lichaamsgewicht|b i2.5|abs||dead-bug,ab-wheel|Steun op je onderarmen met je lichaam in één lijn.;Span je buik en billen aan.;Noteer het aantal seconden als herhalingen.
dead-bug|Dead bug|Lichaamsgewicht|b i1|abs||plank|Lig op je rug met armen en knieën omhoog.;Strek tegengestelde arm en been.;Houd je onderrug tegen de vloer.
hanging-leg-raise|Hanging leg raise|Lichaamsgewicht|b i1|abs||cable-crunch|Hang aan een stang met gestrekte armen.;Breng je benen omhoog door je bekken te kantelen.;Zak zonder te zwaaien.
cable-crunch|Cable crunch|Kabel|i2.5|abs||hanging-leg-raise|Kniel voor de kabel met het touw naast je hoofd.;Rol je romp omlaag richting je heupen.;Kom rustig terug.
ab-wheel|Ab wheel|Ab wheel|b i1|abs|shoulders,back|plank|Start op je knieën met je armen onder je schouders.;Rol naar voren met aangespannen buik.;Trek jezelf terug zonder je rug hol te trekken.
kettlebell-swing|Kettlebell swing|Kettlebell|c i4|glutes,hamstrings|lower_back|romanian-deadlift|Zwaai de kettlebell tussen je benen met een rechte rug.;Strek je heupen krachtig.;Laat de kettlebell door momentum tot borsthoogte komen.
`;
var EXERCISES = RAW.trim().split("\n").map((line) => {
  const [slug, name2, equipment, flags, primary, secondary, alternatives, steps] = line.split("|");
  const f = flags.split(" ");
  const list2 = (s) => s ? s.split(",") : [];
  return {
    slug,
    name: name2,
    equipment,
    compound: f.includes("c"),
    bodyweight: f.includes("b"),
    increment: Number(f.find((x) => x.startsWith("i")).slice(1)),
    primary: list2(primary),
    secondary: list2(secondary),
    alternatives: list2(alternatives),
    steps: steps.split(";")
  };
});

// src/lib/uuid.ts
function stableId(key) {
  let h = [1779033703, 3144134277, 1013904242, 2773480762];
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    h = [h[1] ^ Math.imul(h[0] ^ c, 596579247), h[2] ^ Math.imul(h[1] ^ c, 2977044465), h[3] ^ Math.imul(h[2] ^ c, 944331445), h[0] ^ Math.imul(h[3] ^ c, 2714995525)];
  }
  const mix = (x) => {
    x = Math.imul(x ^ x >>> 16, 2246822507);
    x = Math.imul(x ^ x >>> 13, 3266489909);
    return (x ^ x >>> 16) >>> 0;
  };
  const sum = h[0] ^ h[1] ^ h[2] ^ h[3], s = h.map((x, i) => mix(x ^ Math.imul(sum, i + 1)).toString(16).padStart(8, "0")).join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-8${s.slice(13, 16)}-${(parseInt(s[16], 16) & 3 | 8).toString(16)}${s.slice(17, 20)}-${s.slice(20)}`;
}

// src/lib/domain/dates.ts
var DAY = 864e5;
var toUtc = (d) => Date.parse(`${d}T00:00:00Z`);
var fromUtc = (ms) => new Date(ms).toISOString().slice(0, 10);
var addDays = (d, n2) => fromUtc(toUtc(d) + n2 * DAY);
var diffDays = (a, b) => Math.round((toUtc(a) - toUtc(b)) / DAY);
function dayInZone(at2, timeZone) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at2);
}
function zonedToUtc(date, time2, timeZone) {
  const wanted = Date.parse(`${date}T${time2.length === 5 ? `${time2}:00` : time2}Z`);
  let guess = wanted;
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).formatToParts(new Date(guess)).map((p) => [p.type, p.value])
    );
    const shown = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    if (shown === wanted) break;
    guess += wanted - shown;
  }
  return new Date(guess);
}

// src/lib/domain/week-goal.ts
var CARDIO_MIN_S = 15 * 60;

// src/lib/domain/types.ts
var CATEGORY_LABEL = {
  strength: "Kracht",
  run: "Hardlopen",
  walk: "Wandelen",
  ride: "Fietsen",
  swim: "Zwemmen",
  other: "Overig"
};

// src/lib/domain/activity-stats.ts
var PLACES = ["gym", "gymCardio", "cardio"];
var GAP = 30 * 6e4;
var GYM_GAP = 2 * 36e5;
var HEAT_KINDS = [...PLACES, "commute"];
var COMMUTE = stableId("sport:woon-werk-elektrisch");
function isDuplicate(a, b) {
  if (a.category !== b.category) return false;
  const as = a.startedAt.getTime(), bs = b.startedAt.getTime();
  const overlap = Math.min(as + a.durationS * 1e3, bs + b.durationS * 1e3) - Math.max(as, bs);
  if (overlap < Math.min(a.durationS, b.durationS) * 1e3 * 0.5) return false;
  if (a.distanceM && b.distanceM) return Math.abs(a.distanceM - b.distanceM) / Math.max(a.distanceM, b.distanceM) <= 0.15;
  return true;
}
function walkCounts(w, min) {
  return w.durationS >= min.minutes * 60 || (w.distanceM ?? 0) >= min.km * 1e3;
}

// src/lib/domain/track-file.ts
function sportSlug(name2, hint = "") {
  const s = `${name2 ?? ""} ${hint}`.toLowerCase().replace(/[_-]/g, " ");
  const map = [
    [/\be ?bike(?! mountain)|elektrisch\w* fiets|woon ?werk|commut/, "woon-werk-elektrisch"],
    [/trail ?run/, "trailrunning"],
    [/run|hardlo|jog|^ ?9 /, "hardlopen"],
    [/mountain ?bik|mtb/, "mountainbiken"],
    [/bik|cycl|ride|fiets/, "fietsen"],
    [/swim|zwem/, "zwemmen"],
    [/mountaineer|bergwandel/, "bergwandelen"],
    [/hik/, "hiken"],
    [/walk|wandel/, "wandelen"],
    [/strength|weight ?train|weight ?lift|kracht/, "krachttraining"],
    [/yoga|pilates/, "yoga"],
    [/padel/, "padel"],
    [/tennis/, "tennis"],
    [/basketball|basketbal/, "basketbal"],
    [/hockey/, "hockey"],
    [/soccer|football|voetbal/, "voetbal"],
    [/fitness equipment|gym|cardio|elliptical/, "fitness"]
  ];
  return map.find(([re]) => re.test(s))?.[1] ?? "overig";
}

// src/lib/domain/commit-parse.ts
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var list = (v) => Array.isArray(v) ? v.map(obj) : [];
var text = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
function amount(v) {
  const o = obj(v), n2 = typeof v === "number" ? v : o.value;
  return typeof n2 === "number" && Number.isFinite(n2) && n2 >= 0 ? { n: n2, unit: String(o.unit ?? "").toLowerCase() } : null;
}
var kilos = (v) => {
  const a = amount(v);
  return a ? Math.round((/lb|pound/.test(a.unit) ? a.n * 0.45359237 : a.n) * 4) / 4 : 0;
};
var seconds = (v) => {
  const a = amount(v);
  return a ? Math.round(/^(ms|milli)/.test(a.unit) ? a.n / 1e3 : /^min/.test(a.unit) ? a.n * 60 : /^h/.test(a.unit) ? a.n * 3600 : a.n) : 0;
};
var meters = (v) => {
  const a = amount(v);
  return a && a.n > 0 ? Math.round(/^(km|kilom)/.test(a.unit) ? a.n * 1e3 : /^mi/.test(a.unit) ? a.n * 1609.344 : a.n) : null;
};
function time(v, zone) {
  const t = text(v);
  if (!t || t.startsWith("1970-")) return null;
  if (/(Z|[+-]\d\d:?\d\d)$/.test(t)) return Date.parse(t) || null;
  const m = /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)/.exec(t);
  try {
    return m ? zonedToUtc(m[1], m[2], zone).getTime() || null : null;
  } catch {
    return null;
  }
}
var own = (slug, name2, primary, secondary = []) => ({ slug: `commit-${slug}`, name: name2, primary, secondary });
var MACHINES = [
  [/reverse (butterfly|fly)|(butterfly|fly) reverse/, own("reverse-fly", "Reverse fly (machine)", ["shoulders"], ["back"])],
  [/butterfly|pec ?deck|chest fly/, { slug: "pec-deck" }],
  [/leg ?press|beinpresse|beenpers/, { slug: "leg-press" }],
  [/leg ?ext|beinstrecker/, { slug: "leg-extension" }],
  [/lying leg ?curl/, { slug: "lying-leg-curl" }],
  [/leg ?curl|beinbeuger/, { slug: "seated-leg-curl" }],
  [/chest ?press|brustpresse|borstpers/, { slug: "chest-press-machine" }],
  [/shoulder ?press|schulterpresse|schouderpers/, { slug: "shoulder-press-machine" }],
  [/lat ?pull|latzug/, { slug: "lat-pulldown" }],
  [/seated row|ruderzug|low row/, own("seated-row", "Seated row (machine)", ["back"], ["biceps"])],
  [/adduct/, own("hip-adduction", "Hip adduction", [])],
  [/abduct/, { slug: "hip-abduction" }],
  [/abdominal|ab ?crunch|bauch/, own("abdominal-crunch", "Abdominal crunch (machine)", ["abs"])],
  [/rotary|rotation|rotator|torso/, own("rotary-torso", "Rotary torso", ["abs"])],
  [/lateral flexion|seitbeuger|side bend/, own("lateral-flexion", "Lateral flexion (machine)", ["abs"])],
  [/back ?ext|r(ü|ue)ckenstrecker|lower back/, own("back-extension", "Back extension (machine)", ["lower_back"], ["glutes"])],
  [/bi[cz]eps/, own("biceps-curl", "Biceps curl (machine)", ["biceps"])],
  [/tri[cz]eps/, own("triceps-press", "Triceps press (machine)", ["triceps"])],
  [/hip ?thrust|glut/, own("hip-thrust", "Hip thrust (machine)", ["glutes"], ["hamstrings"])],
  [/squat|kniebeuge/, own("squat", "Squat (machine)", ["quads", "glutes"], ["hamstrings"])],
  [/seated calf/, { slug: "seated-calf-raise" }],
  [/calf|wade/, own("calf", "Calf press (machine)", ["calves"])],
  [/lateral raise|seitheben/, own("lateral-raise", "Lateral raise (machine)", ["shoulders"])]
];
var OWN_MACHINES = MACHINES.flatMap(([, m]) => "name" in m ? [m] : []);
function machine(label2) {
  const name2 = label2.replace(/^egym\s+/i, "").trim().slice(0, 60), key = name2.toLowerCase();
  const free = /barbell|dumbbell|kettlebell|langhantel|kurzhantel|halter|bodyweight|cable|kabel/.test(key);
  return !free && MACHINES.find(([re]) => re.test(key))?.[1] || own(key.normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "onbekend", name2 || "Onbekende oefening", []);
}
function parseTest(m) {
  const label2 = text(obj(m.exercise).label), at2 = time(m.createdAt, text(m.timezone) ?? "UTC"), kg2 = kilos(m.strength);
  return label2 && at2 !== null && kg2 > 0 && m.source === "fitness_machine" ? { machine: machine(label2), at: new Date(at2), kg: kg2 } : null;
}
var REST_MS = 25 * 6e4;
var lastSeen = (workouts) => Math.max(0, ...workouts.flatMap((w) => {
  const zone = text(w.timezone) ?? "Europe/Amsterdam";
  return [w, ...list(w.exercises)].flatMap((x) => [time(x.completedAt, zone) ?? 0, time(x.createdAt, zone) ?? 0]);
}));
var MAX = 4 * 3600;
var PER_SET = 75;
function parseCommit(w) {
  const none = { session: null, cardio: [] }, code = text(w.code), zone = text(w.timezone) ?? "Europe/Amsterdam", end = time(w.completedAt, zone) ?? time(w.createdAt, zone);
  if (!code || !end) return none;
  const exercises = list(w.exercises).filter((e) => obj(e.source).code !== "connected_app").map((e, i) => {
    const a = obj(e.attributes), sets = list(a.sets_of_reps_and_weight_or_duration_and_weight).map((x) => ({ reps: Math.round(amount(x.reps)?.n ?? 0), weightKg: kilos(x.weight) })).filter((x) => x.reps > 0 && x.reps <= 500 && x.weightKg <= 1e3);
    return { i, e, a, sets, label: text(e.name) ?? "", end: time(e.completedAt, zone), kcal: amount(a.calories)?.n ?? 0 };
  });
  const lifts = exercises.filter((x) => x.sets.length && x.label).sort((x, y) => (x.end ?? 0) - (y.end ?? 0) || x.i - y.i);
  let session = null;
  if (lifts.length) {
    const n2 = lifts.reduce((t, x) => t + x.sets.length, 0), ends = lifts.map((x) => x.end).filter((x) => x !== null), last = ends.length ? Math.max(...ends) : end, first = ends.length ? Math.min(...ends) - PER_SET * 1e3 : last;
    const durationS = Math.min(MAX, Math.max(60, n2 * PER_SET, Math.round((last - first) / 1e3))), kcal = Math.round(lifts.reduce((t, x) => t + x.kcal, 0));
    const by = /* @__PURE__ */ new Map();
    for (const x of lifts) {
      const m = machine(x.label), at2 = by.get(m.slug);
      if (at2) at2.sets.push(...x.sets);
      else by.set(m.slug, { machine: m, sets: [...x.sets] });
    }
    session = { externalId: code, codes: exercises.flatMap((x) => text(x.e.code) ?? []), title: (text(w.workoutPlanLabel) ?? "COMMIT-training").slice(0, 80), startedAt: new Date(last - durationS * 1e3), durationS, calories: kcal || null, exercises: [...by.values()], raw: w };
  }
  const cardio2 = exercises.filter((x) => !x.sets.length).flatMap((x) => {
    const durationS = seconds(x.a.duration), distanceM = meters(x.a.distance), hr = amount(x.a.average_heart_rate)?.n ?? 0;
    if (durationS < 60 || durationS > 172800) return [];
    const key = x.label.toLowerCase(), pace = distanceM ? distanceM / durationS : 0;
    const typeSlug = /treadmill|loopband|laufband/.test(key) ? pace > 0 && pace < 1.9 ? "wandelen" : "hardlopen" : /ergometer/.test(key) && !/row|ruder|cross/.test(key) ? "fietsen" : /cross|ellip|stair|step|row|ruder|roei/.test(key) ? "overig" : sportSlug(key);
    return [{ externalId: `${code}:${text(x.e.code) ?? x.i}`, typeSlug, title: x.label.slice(0, 120) || null, startedAt: new Date((x.end ?? end) - durationS * 1e3), durationS, distanceM: distanceM && distanceM <= 1e6 ? distanceM : null, avgHr: hr >= 25 && hr <= 250 ? Math.round(hr) : null, maxHr: null, calories: x.kcal ? Math.round(x.kcal) : null, elevationM: null, raw: x.e }];
  });
  return { session, cardio: cardio2 };
}

// src/lib/domain/fitness.ts
var trusted = (rows2) => rows2.map((a) => a.gpsOff ? { ...a, distanceM: null, splits: null } : a);
var mean = (n2) => n2.reduce((a, b) => a + b, 0) / n2.length;
function withEasy(rows2, under) {
  return !under ? rows2 : rows2.map((a) => {
    const z = a.hrZones, b = z?.beats;
    if (a.category !== "run" || !z || z.easy === under - 1) return a;
    const beats = b?.seconds.reduce((x, y) => x + y, 0) ?? 0;
    if (!b || !beats || z.seconds.length !== 5) return { ...a, hrZones: null };
    const total = z.seconds.reduce((x, y) => x + y, 0), easy = Math.round(total * b.seconds.reduce((n2, s, i) => b.from + i < under ? n2 + s : n2, 0) / beats), hard = Math.min(total - easy, z.seconds[3] + z.seconds[4]), top2 = Math.min(hard, z.seconds[4]), low = Math.min(easy, z.seconds[0]);
    return { ...a, hrZones: { ...z, easy: under - 1, seconds: [low, easy - low, total - easy - hard, hard - top2, top2] } };
  });
}
function zoneShare(rows2) {
  const zoned = rows2.filter((a) => a.hrZones?.seconds.length === 5), sum = (from) => zoned.reduce((n2, a) => n2 + a.hrZones.seconds.slice(from).reduce((x, y) => x + y, 0), 0), all = sum(0);
  return all >= 1200 ? { above: sum(2) / all, hard: sum(3) / all, easy: zoned.findLast((a) => a.hrZones.easy)?.hrZones.easy ?? null, count: zoned.length } : null;
}
var median = (n2) => {
  const s = [...n2].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
function pacing(a) {
  const k = (a.splits ?? []).filter((s) => s.km >= 0.99).map((s) => s.seconds / s.km);
  if (k.length < 4) return null;
  const third = Math.max(1, Math.floor(k.length / 3)), first = k[0], last = mean(k.slice(-third)), middle = median(k.slice(1, -1)), out = { first, middle, last };
  if (first <= middle * 0.94 && last >= first * 1.06) return { kind: "fast_start", ...out };
  if (last >= middle * 1.08) return { kind: "fade", ...out };
  return k.at(-1) <= middle * 0.9 && k.at(-1) < first ? { kind: "fast_finish", ...out, last: k.at(-1) } : null;
}

// src/lib/domain/garmin-parse.ts
var n = (o, ...keys) => {
  for (const k of keys) if (typeof o[k] === "number" && Number.isFinite(o[k])) return o[k];
  return null;
};
var heart = (v) => v !== null && v >= 25 && v <= 250 ? Math.round(v) : null;
var gpsOff = (d) => !!d?.gps && (d.gps.missing >= 120 || d.gps.jumps >= 5);
function easyHr(zones) {
  const z = zones.find((x) => x.sport === "RUNNING") ?? zones.find((x) => x.sport === "DEFAULT") ?? zones[0], floor = z && heart(n(z, "zone3Floor"));
  return floor ? floor - 1 : void 0;
}
function toActivity(o, detail, easy) {
  const id = o.activityId, start = String(o.startTimeGMT ?? ""), dur = n(o, "duration", "elapsedDuration", "movingDuration");
  const startedAt = new Date(/Z$|[+-]\d\d:?\d\d$/.test(start) ? start : `${start.replace(" ", "T")}Z`);
  if (!id || Number.isNaN(startedAt.getTime()) || !dur || dur < 1) return null;
  const type = o.activityType, key = typeof type === "string" ? type : String(type?.typeKey ?? "");
  const meters2 = n(o, "distance"), calories = n(o, "calories"), up = n(o, "elevationGain");
  const zones = [1, 2, 3, 4, 5].map((i) => Math.round(n(o, `hrTimeInZone_${i}`) ?? 0)), vo2 = n(o, "vO2MaxValue"), run = /run/.test(key);
  return {
    externalId: String(id),
    typeSlug: sportSlug(key),
    title: typeof o.activityName === "string" ? o.activityName.slice(0, 120) : null,
    startedAt,
    durationS: Math.min(172800, Math.round(dur)),
    distanceM: meters2 ? Math.round(meters2) : null,
    avgHr: heart(n(o, "averageHR")),
    maxHr: heart(n(o, "maxHR")),
    calories: calories === null ? null : Math.round(calories),
    elevationM: up === null ? null : Math.round(up),
    raw: o,
    // Een bestand kan ook een oude VO2 max herhalen, zoals bij fietsen. Alleen als Garmin er bij de activiteit zelf een noemt, telt hij.
    vo2max: vo2 && vo2 >= 10 && vo2 < 100 ? detail?.vo2 && Math.abs(detail.vo2 - vo2) <= 1.5 ? detail.vo2 : vo2 : null,
    hrZones: zones.some((x) => x > 0) ? { seconds: zones, ...easy && { easy }, ...run && detail?.beats && { beats: detail.beats } } : null,
    splits: run && detail?.splits?.length ? detail.splits : null,
    gpsOff: run && gpsOff(detail) || null
  };
}

// src/lib/format.ts
var nf = (d, min = 0) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: d, minimumFractionDigits: min });
var dec = (n2, d = 1) => nf(d).format(n2);
var kg = (n2) => `${nf(2).format(n2)} kg`;
var km = (m) => `${nf(m >= 1e5 ? 0 : 1).format(m / 1e3)} km`;
function duration(s) {
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} u`;
}
function clock(s) {
  const t = Math.max(0, Math.round(s)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), r = t % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
}
var at = (d) => /* @__PURE__ */ new Date(`${d}T12:00:00Z`);
var df = (o) => new Intl.DateTimeFormat("nl-NL", { timeZone: "UTC", ...o });
var dateLong = (d) => df({ weekday: "long", day: "numeric", month: "long" }).format(at(d));
var dateShort = (d) => df({ day: "numeric", month: "short" }).format(at(d));

// src/lib/domain/body.ts
function weeklySlope(points) {
  if (points.length < 5) return null;
  const s = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const days2 = diffDays(s.at(-1).date, s[0].date);
  if (days2 < 14) return null;
  const xs = s.map((p) => diffDays(p.date, s[0].date)), ys = s.map((p) => p.value);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const num = xs.reduce((n2, x, i) => n2 + (x - mx) * (ys[i] - my), 0), den = xs.reduce((n2, x) => n2 + (x - mx) ** 2, 0);
  return { perWeek: num / den * 7, n: s.length, days: days2 };
}

// src/lib/domain/strength.ts
var workSets = (s) => s.sets.filter((x) => !x.isWarmup && x.reps > 0);
var ENOUGH_SETS = 4;
var KEEP_SETS = 2;
var ARMS = ["shoulders", "biceps", "triceps"];
var FOCUS = [...ARMS, "chest", "back"];
var enoughSets = (m) => FOCUS.includes(m) ? ENOUGH_SETS : KEEP_SETS;
var setsPerTraining = (primary) => primary.some((m, i) => !i && enoughSets(m) === ENOUGH_SETS) ? 2 : 1;
var ENOUGH_TEXT = `${ENOUGH_SETS} sets voor je armen, schouders, borst en bovenrug en ${KEEP_SETS} voor de rest`;

// src/lib/domain/strength-tests.ts
var BACK = 91;
var MIN_GAP = 28;
var RECENT = 70;
var WINDOW = 182;
var STALL_DAYS = 56;
var SAME = 0.03;
var days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function strengthTrends(tests, today) {
  const by = /* @__PURE__ */ new Map();
  for (const t of [...tests].filter((x) => x.date <= today).sort((a, b) => a.date.localeCompare(b.date))) (by.get(t.exerciseId) ?? by.set(t.exerciseId, []).get(t.exerciseId)).push(t);
  const out = [];
  for (const [id, h] of by) {
    const points = h.map((t) => ({ date: t.date, value: t.kg })), last = points.at(-1);
    if (last.date < addDays(today, -RECENT)) continue;
    const old = points.filter((p) => p.date <= addDays(today, -BACK)).at(-1) ?? points[0], from = days(old.date, last.date) >= MIN_GAP ? old : null;
    let best2 = points.find((p) => p.date >= addDays(today, -WINDOW));
    for (const p of points) if (p.date > best2.date && p.value > best2.value) best2 = p;
    const since = points.filter((p) => p.date > best2.date).length, stalled = since >= 2 && days(best2.date, today) >= STALL_DAYS;
    out.push({ id, slug: h[0].exerciseSlug, name: h[0].exerciseName.replace(/ \(machine\)$/, ""), points, now: last.value, date: last.date, from, change: from && last.value / from.value - 1, best: best2, stalledWeeks: stalled ? Math.floor(days(best2.date, today) / 7) : null });
  }
  return out.sort((a, b) => (b.change ?? -9) - (a.change ?? -9) || a.name.localeCompare(b.name));
}

// src/lib/domain/sport-tip.ts
var STRENGTH = "/analyse?deel=kracht";
var CARDIO = "/analyse?deel=cardio";
var median2 = (n2) => {
  const s = [...n2].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
var and = (n2) => n2.length > 1 ? `${n2.slice(0, -1).join(", ")} en ${n2.at(-1)}` : n2[0];
var label = (name2) => name2.replace(/ \(machine\)$/, "").toLowerCase();
function top(l) {
  const sets = workSets(l);
  if (!sets.length || l.bodyweight) return null;
  const weight = Math.max(...sets.map((s) => s.weightKg)), main = sets.filter((s) => s.weightKg === weight), rirs = main.flatMap((s) => s.rir === null ? [] : [s.rir]);
  return weight > 0 ? { slug: l.exerciseSlug, id: l.exerciseId, name: label(l.exerciseName), date: l.date, weight, reps: Math.min(...main.map((s) => s.reps)), first: main[0].reps, target: l.repMax ?? 10, sets: sets.length, step: l.incrementKg, rir: rirs.length ? Math.min(...rirs) : null, planned: l.repMin !== null, primary: l.primary } : null;
}
var fit = (n2, t) => {
  const s = t.step > 0 && Number.isInteger(t.weight / t.step) ? t.step : 1;
  return Math.round(n2 / s) * s;
};
var heavier = (t) => {
  const s = fit(t.weight * 1.05, t);
  return s > t.weight ? s : t.weight + (t.step > 0 && Number.isInteger(t.weight / t.step) ? t.step : 1);
};
var MAX_REPS = 10;
function push(h) {
  const t = h.at(-1);
  if (t.reps < Math.min(t.target, MAX_REPS)) return null;
  if (t.primary[0] !== "lower_back") return { move: "heavier", weight: heavier(t), reps: 8, build: false };
  const near = h.filter((x) => x.date > addDays(t.date, -42)), most = Math.max(...near.map((x) => x.weight)), step = Math.max(fit(t.weight * 1.025, t), t.weight + Math.max(1, fit(1, t)));
  if (t.weight < most) return { move: "heavier", weight: Math.min(most, step), reps: MAX_REPS, build: true };
  return near.some((x) => x.weight <= t.weight * 0.93) ? null : { move: "lighter", weight: fit(t.weight * 0.9, t), reps: MAX_REPS, build: false };
}
var MISSING = [["shoulders", "de shoulder press", "shoulder-press-machine"], ["biceps", "een bicepsoefening", "commit-biceps-curl"], ["triceps", "een tricepsoefening", "commit-triceps-press"], ["back", "roeien of de lat pulldown", "lat-pulldown"], ["chest", "de chest press", "chest-press-machine"], ["quads", "de leg press", "leg-press"], ["hamstrings", "de leg curl", "seated-leg-curl"], ["abs", "een buikapparaat", "commit-abdominal-crunch"], ["lower_back", "de back extension", "commit-back-extension"]];
var MUSCLE = { back: "bovenrug", chest: "borst", quads: "bovenbenen", hamstrings: "hamstrings", shoulders: "schouders", abs: "buik", lower_back: "onderrug", triceps: "triceps", biceps: "biceps" };
var onDay = (day, slug) => {
  const l = day.lifts.find((x) => x.exerciseSlug === slug);
  return l ? top(l) : null;
};
var found = (parts) => {
  const p = parts.filter((x) => x !== null);
  return p.length ? and(p) : null;
};
var moved = (t, now) => `je ging op de ${t.name} van ${kg(t.weight)} naar ${kg(now.weight)}`;
function judge({ lifts, tests, today }) {
  const recent = lifts.filter((l) => l.date > addDays(today, -28) && l.date <= today && workSets(l).length), by = /* @__PURE__ */ new Map();
  for (const t of lifts.filter((l) => l.date > addDays(today, -70) && l.date <= today).map(top)) if (t) (by.get(t.slug) ?? by.set(t.slug, []).get(t.slug)).push(t);
  const all = [...by.values()].map((h) => h.sort((a, b) => a.date.localeCompare(b.date))).filter((h) => h.at(-1).date > addDays(today, -28));
  const heavy = all.flatMap((h) => {
    const t = h.at(-1), same = all.flatMap((x) => x.filter((y) => y.date === t.date && y.slug !== t.slug && !y.planned)), goal = !t.planned && same.length >= 3 ? Math.min(MAX_REPS, median2(same.map((y) => y.reps))) : 0;
    return goal && t.first < goal && t.reps <= goal - 3 && t.reps <= 8 ? [{ ...t, goal: Math.round(goal), next: fit(t.weight * (1 + t.reps / 30) / (1 + goal / 30), t) }] : [];
  }).filter((t) => t.next < t.weight).sort((a, b) => b.date.localeCompare(a.date) || a.reps - b.reps), used = new Set(heavy.map((t) => t.slug));
  const trends = strengthTrends(tests, today), careful = new Set(trends.filter((t) => t.stalledWeeks !== null && by.get(t.slug)?.at(-1)?.primary[0] === "lower_back").map((t) => t.slug));
  const light = all.flatMap((h) => {
    const t = h.at(-1), i = h.findLastIndex((x) => x.weight !== t.weight || x.reps < t.target || x.rir !== null && x.rir < 1), run = h.slice(i + 1);
    return !used.has(t.slug) && !careful.has(t.slug) && run.length >= 3 && diffDays(t.date, run[0].date) >= 10 ? [{ ...t, times: run.length }] : [];
  }).sort((a, b) => b.times - a.times || b.weight - a.weight);
  for (const t of light) used.add(t.slug);
  const back = all.flatMap((h) => {
    const t = h.at(-1), b = h.filter((x) => x.reps >= t.reps && x.weight >= t.weight * 1.1).sort((x, y) => y.weight - x.weight || y.date.localeCompare(x.date))[0];
    return b && !used.has(t.slug) && !careful.has(t.slug) ? [{ t, b }] : [];
  }).sort((x, y) => y.b.weight / y.t.weight - x.b.weight / x.t.weight);
  const sets = (id) => {
    const n2 = recent.filter((l) => l.exerciseId === id).map((l) => workSets(l).length);
    return n2.length ? n2.reduce((a, b) => a + b, 0) / n2.length : 0;
  };
  const weak = trends.filter((t) => t.change !== null && t.change < SAME && sets(t.id) > 0 && sets(t.id) < 1.7 && setsPerTraining(recent.find((l) => l.exerciseId === t.id).primary) > 1);
  const stuck = trends.filter((t) => t.stalledWeeks !== null && sets(t.id) > 0 && !used.has(t.slug) && !weak.some((w) => w.id === t.id)).sort((a, b) => b.stalledWeeks - a.stalledWeeks).flatMap((t) => {
    const h = by.get(t.slug), next = h?.length ? push(h) : null;
    return next ? [{ ...t, next }] : [];
  });
  return { recent, by, all, heavy, light, back, weak, stuck };
}
function strengthTips(d) {
  const j = judge(d), { recent, by } = j, heavy = j.heavy.slice(0, 2), light = j.light.slice(0, 2), back = j.back[0], weak = j.weak.at(-1), stuck = j.stuck[0], out = [];
  if (!recent.length) return out;
  if (heavy.length) out.push({
    key: "lighter",
    machines: heavy.map((t) => t.slug),
    title: `Zet de ${and(heavy.map((t) => t.name))} iets lichter`,
    href: STRENGTH,
    why: `Je haalde ${and(heavy.map((t) => `${t.reps} herhalingen op de ${t.name}`))}, op je andere oefeningen die dag ongeveer ${heavy[0].goal}.`,
    step: `Probeer ${and(heavy.map((t) => `${kg(t.next)} in plaats van ${kg(t.weight)}`))}, zodat je de hele set netjes afmaakt.`,
    done: (day) => found(heavy.map((t) => {
      const now = onDay(day, t.slug);
      return now && now.weight < t.weight && now.reps > t.reps ? `je haalde ${now.reps} herhalingen op de ${t.name} met ${kg(now.weight)}` : null;
    }))
  });
  if (light.length) out.push({
    key: "heavier",
    machines: light.map((t) => t.slug),
    title: `Zet de ${and(light.map((t) => t.name))} wat zwaarder`,
    href: STRENGTH,
    why: `Je haalde de laatste ${light.at(-1).times} keer al je herhalingen met hetzelfde gewicht.`,
    step: `Probeer ${and(light.map((t) => `${kg(heavier(t))} op de ${t.name}`))}. Een paar herhalingen minder is dan prima.`,
    done: (day) => found(light.map((t) => {
      const now = onDay(day, t.slug);
      return now && now.weight > t.weight ? moved(t, now) : null;
    }))
  });
  if (back) out.push({
    key: "back_up",
    machines: [back.t.slug],
    title: `Er kan meer op de ${back.t.name}`,
    href: STRENGTH,
    why: `Op ${dateShort(back.b.date)} deed je ${back.b.reps} keer ${kg(back.b.weight)}, de laatste keer ${back.t.reps} keer ${kg(back.t.weight)}.`,
    step: `Ga de volgende keer naar ${kg(fit((back.b.weight + back.t.weight) / 2, back.t))}. Had je een reden om te verlagen, zoals pijn, laat het dan zo.`,
    done: (day) => {
      const now = onDay(day, back.t.slug);
      return now && now.weight > back.t.weight * 1.05 && now.reps >= Math.min(8, back.t.reps - 2) ? moved(back.t, now) : null;
    }
  });
  if (weak) out.push({
    key: "second_set",
    machines: [weak.slug],
    title: `Doe een tweede set op de ${label(weak.name)}`,
    href: STRENGTH,
    why: `Je doet er meestal één set en je krachtmeting ging van ${kg(weak.from.value)} naar ${kg(weak.now)}.`,
    step: "Neem twee minuten rust en doe daarna dezelfde set nog een keer.",
    done: (day) => {
      const l = day.lifts.find((x) => x.exerciseId === weak.id), n2 = l ? workSets(l).length : 0;
      return n2 >= 2 ? `je deed ${n2} sets op de ${label(weak.name)}` : null;
    }
  });
  if (stuck) out.push({
    key: "stuck",
    machines: [stuck.slug],
    title: stuck.next.build ? `Zet de ${label(stuck.name)} weer een stapje zwaarder` : stuck.next.move === "lighter" ? `Zet de ${label(stuck.name)} even wat lichter` : `Doe de ${label(stuck.name)} zwaarder, met 6 tot 8 herhalingen`,
    href: STRENGTH,
    why: `Je kracht staat daar al ${stuck.stalledWeeks} weken stil.`,
    step: stuck.next.build ? `Neem nu ${kg(stuck.next.weight)} en ga elke training een klein stapje omhoog.` : stuck.next.move === "lighter" ? `Doe ${stuck.next.reps} herhalingen met ${kg(stuck.next.weight)} en ga daarna elke training een klein stapje omhoog.` : `Neem ${kg(stuck.next.weight)}. Haal je daar ${MAX_REPS} herhalingen mee, dan kan het weer zwaarder.`,
    done: (day) => {
      const old = by.get(stuck.slug)?.at(-1), now = onDay(day, stuck.slug);
      return old && now && now.reps >= 6 && (stuck.next.move === "heavier" ? now.weight > old.weight : now.weight < old.weight) ? moved(old, now) : null;
    }
  });
  const gap = new Set(recent.map((l) => l.date)).size >= 3 && MISSING.find(([m]) => !recent.some((l) => l.primary.includes(m)));
  if (gap) out.push({
    key: `add:${gap[0]}`,
    machines: gap[2] ? [gap[2]] : [],
    title: `Doe er een oefening voor je ${MUSCLE[gap[0]]} bij`,
    href: STRENGTH,
    why: `In de laatste vier weken deed je geen oefening speciaal voor je ${MUSCLE[gap[0]]}.`,
    step: `Neem bijvoorbeeld ${gap[1]} mee, ${setsPerTraining([gap[0]]) > 1 ? "twee sets" : "één set"} van tien.`,
    done: (day) => day.lifts.some((l) => l.primary.includes(gap[0]) && workSets(l).length) ? `je trainde je ${MUSCLE[gap[0]]}` : null
  });
  const setsFor = (rows2, m) => rows2.filter((l) => l.primary.some((x) => m.includes(x))).reduce((n2, l) => n2 + workSets(l).length, 0), PUSH = ["chest", "shoulders", "triceps"], PULL = ["back", "biceps"];
  const count = (m) => setsFor(recent, m), push2 = count(PUSH), pull = count(PULL);
  if (!gap && push2 + pull >= 8 && Math.max(push2, pull) >= Math.min(push2, pull) * 1.75) out.push(push2 > pull ? { key: "pull", title: "Doe er een trekoefening bij", href: STRENGTH, why: `Je deed de laatste vier weken ${push2} sets duwen en ${pull} sets trekken.`, step: "Neem bijvoorbeeld roeien of de lat pulldown mee, twee sets van tien.", done: (day) => setsFor(day.lifts, PULL) >= 2 && setsFor(day.lifts, PULL) >= setsFor(day.lifts, PUSH) ? "je trok evenveel of meer dan je duwde" : null } : { key: "push", title: "Doe er een duwoefening bij", href: STRENGTH, why: `Je deed de laatste vier weken ${pull} sets trekken en ${push2} sets duwen.`, step: "Neem bijvoorbeeld de chest press of shoulder press mee, twee sets van tien.", done: (day) => setsFor(day.lifts, PUSH) >= 2 && setsFor(day.lifts, PUSH) >= setsFor(day.lifts, PULL) ? "je duwde evenveel of meer dan je trok" : null });
  const reps = recent.flatMap((l) => workSets(l).map((s) => s.reps)), usual = median2(reps), days2 = new Set(recent.map((l) => l.date));
  if (days2.size >= 4 && (usual > 8 || usual <= 7) && reps.filter((r) => Math.abs(r - usual) <= 1).length >= reps.length * 0.9) out.push({
    key: "reps",
    title: usual > 8 ? "Doe eens minder herhalingen met meer gewicht" : "Doe eens tien herhalingen met iets minder gewicht",
    href: STRENGTH,
    why: `Bijna al je sets van de laatste vier weken waren rond de ${Math.round(usual)} herhalingen.`,
    step: usual > 8 ? "Doe een training met sets van 6 tot 8 en zet het gewicht ongeveer 10% hoger." : "Doe een training met sets van 10 en zet het gewicht ongeveer 10% lager.",
    done: (day) => {
      const n2 = day.lifts.flatMap((l) => workSets(l).map((x) => x.reps)), m = n2.length ? median2(n2) : usual;
      return (usual > 8 ? m <= usual - 2 : m >= usual + 2) ? `je deed je sets nu met ongeveer ${Math.round(m)} herhalingen in plaats van ${Math.round(usual)}` : null;
    }
  });
  const last = recent.reduce((a, b) => b.date >= a.date ? b : a);
  out.push({ key: "tempo", machines: [last.exerciseSlug], title: "Laat het gewicht langzamer zakken", href: STRENGTH, why: "Zo werkt je spier langer met hetzelfde gewicht, en je houdt de beweging beter onder controle.", step: `Tel tot drie op de terugweg. Begin ermee op de ${label(last.exerciseName)}.` });
  return out;
}
var minutes = (a) => a.durationS / 60;
var steady = (rows2) => {
  const v = rows2.flatMap((a) => a.distanceM ? [a.distanceM / a.durationS] : []);
  return v.length >= 3 && v.length >= rows2.length * 0.7 && Math.max(...v) - Math.min(...v) <= median2(v) * 0.12 ? median2(v) : null;
};
var BLOCKS = "Fiets vijf minuten licht in, rond 80 rpm. Zet de fiets dan zes keer één minuut 2 tot 4 standen zwaarder bij 80 tot 90 rpm, met steeds twee minuten licht ertussen. Kom je onder 70 rpm, dan staat hij te zwaar. Fiets twee minuten uit.";
function cardioTips({ activities, today }) {
  const recent = activities.filter((a) => a.date > addDays(today, -42) && a.date <= today && minutes(a) >= 5).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const runs = recent.filter((a) => a.category === "run"), rides = recent.filter((a) => a.category === "ride"), out = [];
  if (!recent.length) return out;
  const zones = zoneShare(runs), these = zones && (zones.count > 1 ? `je laatste ${zones.count} loopjes` : "je laatste loop"), last = runs.at(-1);
  if (zones && zones.above >= 0.6) out.push({
    key: "run_easier",
    title: "Loop eens een stuk rustiger",
    href: CARDIO,
    why: `In ${these} zat je hartslag ${Math.round(zones.above * 100)}% van de tijd boven je rustige zone.`,
    step: zones.easy ? `Blijf een hele loop onder de ${zones.easy + 1} slagen per minuut. Wandel gerust een stukje als hij te hoog wordt.` : "Loop zo langzaam dat je hele zinnen kunt praten, ook als dat traag voelt.",
    done: (day) => {
      const z = zoneShare(day.runs);
      return z && z.above < 0.5 && z.above < zones.above ? `je hartslag zat ${Math.round((1 - z.above) * 100)}% van je loop in je rustige zone` : null;
    }
  });
  const evenRun = (day) => day.runs.some((a) => (a.splits ?? []).filter((x) => x.km >= 0.99).length >= 4 && !pacing(a)) ? "je liep van begin tot eind gelijkmatig" : null;
  const split = last && pacing(last), per = (n2) => `${clock(n2)} per kilometer`;
  if (split?.kind === "fast_start") out.push({ key: "run_even", title: "Begin je loop rustiger", href: `/activiteiten/${last.id}`, why: `Op ${dateShort(last.date)} liep je de eerste kilometer in ${clock(split.first)} en aan het eind ${per(split.last)}.`, step: `Loop de eerste kilometer rond de ${clock(split.middle)}. Versnel pas als je halverwege bent.`, done: evenRun });
  if (split?.kind === "fade") out.push({ key: "run_even", title: "Kies een tempo dat je volhoudt", href: `/activiteiten/${last.id}`, why: `Op ${dateShort(last.date)} zakte je tempo aan het eind van ${clock(split.middle)} naar ${per(split.last)}.`, step: `Loop de volgende keer vanaf het begin rond de ${clock(split.middle * 1.04)} per kilometer.`, done: evenRun });
  if (split?.kind === "fast_finish") out.push({ key: "run_even", title: "Loop het middenstuk iets sneller", href: `/activiteiten/${last.id}`, why: `Op ${dateShort(last.date)} liep je de laatste kilometer in ${clock(split.last)}, terwijl je ervoor rond de ${clock(split.middle)} zat. Mogelijk had je nog wat over.`, step: `Probeer op een dag dat je stevig wilt lopen het middenstuk rond de ${clock(split.middle * 0.96)} per kilometer.`, done: evenRun });
  if (rides.length >= 3) out.push({ key: "ride_harder", title: "Fiets na je kracht in korte blokken", href: "/sportschool", why: `Je laatste ${rides.length} ritten duurden gemiddeld ${Math.round(rides.reduce((n2, a) => n2 + minutes(a), 0) / rides.length)} minuten. Afwisselen in tempo is een sterkere prikkel voor je conditie.`, step: BLOCKS });
  if (runs.length < 6) out.push(runs.length ? { key: "run_more", title: "Ga eens vaker hardlopen", href: CARDIO, why: `Je ging de laatste zes weken ${runs.length} keer hardlopen.`, step: "Maak er één rustige loop per week van. Samen met je blokken op de fiets is dat een goede basis voor een betere conditie.", done: (day) => day.runs.length && diffDays(day.runs[0].date, last.date) <= 10 ? "je liep twee keer in anderhalve week" : null } : { key: "run_start", title: rides.length ? "Ga eens hardlopen in plaats van fietsen" : "Ga eens hardlopen", href: CARDIO, why: "Dat deed je de laatste zes weken niet. Je belast er je kuiten en je conditie anders mee.", step: "Begin op de loopband: wissel een kwartier lang één minuut hardlopen af met één minuut wandelen.", done: (day) => day.runs.length ? "je ging hardlopen" : null });
  if (runs.length >= 3) {
    const far = runs.flatMap((a) => a.distanceM ? [a.distanceM] : []), speed = steady(runs);
    if (far.length >= 3 && Math.max(...far) <= median2(far) * 1.3) out.push({ key: "run_longer", title: "Maak één loopje langer", href: CARDIO, why: `Je loopjes zijn allemaal ongeveer ${km(median2(far))}.`, step: `Loop er één van ${km(Math.max(...far) * 1.1)} en doe die rustiger dan je andere.`, done: (day) => {
      const m = Math.max(0, ...day.runs.map((a) => a.distanceM ?? 0));
      return m >= Math.max(...far) * 1.05 ? `je liep ${km(m)}` : null;
    } });
    if (speed && !zones) out.push({ key: "run_easier", title: "Loop eens een stuk rustiger", href: CARDIO, why: "Je loopt bijna elke keer in hetzelfde tempo. Rustige loopjes geven je ruimte om vaker en langer te lopen.", step: "Loop zo langzaam dat je hele zinnen kunt praten, ook als dat traag voelt." });
    if (zones ? zones.hard < 0.1 : speed) out.push({ key: "run_harder", title: "Loop eens harder, in blokken", href: CARDIO, why: zones ? `In ${these} zat je hartslag maar ${Math.round(zones.hard * 100)}% van de tijd in een hoge zone. Van korte snelle stukken word je sneller.` : "Je loopt bijna elke keer in hetzelfde tempo. Van korte snelle stukken word je sneller.", step: "Loop tien minuten in. Doe dan zes keer één minuut hard en twee minuten rustig.", done: (day) => {
      const z = zoneShare(day.runs);
      return z && z.hard >= 0.15 ? `je zat ${Math.round(z.hard * 100)}% van je loop in een hoge zone` : null;
    } });
  }
  return out;
}
var mean2 = (n2) => n2.reduce((a, b) => a + b, 0) / n2.length;
function bodyTip({ weights, tests, lifts, today }) {
  if (!lifts.some((l) => l.date > addDays(today, -28) && l.date <= today)) return null;
  const href = "/analyse?deel=gewicht", slope = weeklySlope(weights.filter((w) => w.date > addDays(today, -35))), kgNow = weights.at(-1)?.value;
  const weaker = strengthTrends(tests, today).filter((t) => t.change !== null), falls = weaker.length >= 2 && median2(weaker.map((t) => t.change)) < -SAME;
  if (slope && kgNow && slope.perWeek < -0.01 * kgNow && falls) return { key: "too_fast", title: "Blijf zwaar trainen nu je afvalt", href, why: "Je valt snel af en je kracht loopt terug.", step: "Houd je gewichten gelijk en haal liever een set weg. Val ook wat langzamer af." };
  const fat = weights.filter((w) => w.fat), now = fat.filter((w) => w.date > addDays(today, -14)), old = fat.filter((w) => w.date > addDays(today, -56) && w.date <= addDays(today, -28));
  if (now.length < 4 || old.length < 4) return null;
  const kilos2 = mean2(now.map((w) => w.value)) - mean2(old.map((w) => w.value)), pct = mean2(now.map((w) => w.fat)) - mean2(old.map((w) => w.fat));
  if (kilos2 < 0.5) return null;
  if (Math.abs(pct) < 1) return { key: "lean_gain", title: "Houd je krachttraining zo vast", href, why: `Je werd ongeveer ${kg(Math.round(kilos2 * 10) / 10)} zwaarder en je vetpercentage bleef ongeveer gelijk. Mogelijk is een deel daarvan spier.`, step: "Verhoog steeds één apparaat tegelijk, zodra je alle herhalingen haalt." };
  return pct >= 1 ? { key: "fat_gain", title: "Fiets of loop wat langer na je krachttraining", href, why: "Je werd zwaarder en je vetpercentage steeg mogelijk mee.", step: "Plak er een kwartier rustig fietsen of lopen aan vast." } : null;
}
function tooMuch({ activities, today }) {
  const runs = activities.filter((a) => a.category === "run" && a.distanceM && a.date <= today), sum = (from, to) => runs.filter((a) => a.date > addDays(today, -from) && a.date <= addDays(today, -to)).reduce((n2, a) => n2 + a.distanceM, 0);
  const now = sum(7, 0), before = sum(35, 7) / 4, weeks = [1, 2, 3, 4].filter((w) => sum(w * 7 + 7, w * 7) > 0).length;
  return weeks >= 3 && now > before * 1.5 && now - before > 3e3 ? { key: "run_less", title: "Houd je volgende loop kort", href: CARDIO, why: `Je liep in zeven dagen ${km(now)}, tegenover gemiddeld ${km(before)} per week ervoor.`, step: "Loop de volgende keer hooguit de helft van je langste loop, in een rustig tempo." } : null;
}
function asOf(d, date) {
  const cut = (x) => x.filter((y) => y.date <= date);
  return { ...d, today: date, activities: cut(d.activities), lifts: cut(d.lifts), tests: cut(d.tests), weights: cut(d.weights), sleep: cut(d.sleep), recovery: cut(d.recovery), protein: cut(d.protein) };
}
var upper = (t) => t[0].toUpperCase() + t.slice(1);
function followed(d, date) {
  const before = asOf(d, addDays(date, -1)), on = (x) => x.filter((y) => y.date === date), acts = on(d.activities);
  const day = { lifts: on(d.lifts), runs: acts.filter((a) => a.category === "run"), rides: acts.filter((a) => a.category === "ride") };
  const much = !!tooMuch(asOf(d, date));
  return [...strengthTips(before), ...cardioTips(before)].filter((t) => !much || !["run_more", "run_longer", "run_harder"].includes(t.key)).flatMap((t) => {
    const what = t.done?.(day);
    return what ? [{ key: `won:${t.key}`, title: `Goed bezig, ${what}`, why: `Dat was de tip "${t.title}".`, step: "Houd dit twee weken vast.", href: `/verslag?dag=${date}` }] : [];
  }).map((t) => ({ ...t, title: upper(t.title) }));
}
function tipsFor(d, kind) {
  const more = tooMuch(d), body = bodyTip(d), rules = kind === "strength" ? [...strengthTips(d), ...body ? [body] : []] : [...more ? [more] : [], ...cardioTips(d).filter((t) => !more || !t.key.startsWith("run_") || t.key === "run_easier")];
  return rules.map(plain).sort((a, b) => Number(b.key.startsWith(kind)) - Number(a.key.startsWith(kind)));
}
var plain = ({ key, title, why, step, href, machines }) => ({ key, title, why, step, href, ...machines?.length ? { machines } : {} });

// src/lib/domain/report.ts
var name = (n2) => n2.replace(/ \(machine\)$/, "");
var plural = (n2, one, more) => `${n2} ${n2 === 1 ? one : more}`;
var best = (l) => {
  const s = workSets(l), weight = Math.max(0, ...s.map((x) => x.weightKg));
  return { weight, reps: Math.max(0, ...s.filter((x) => x.weightKg === weight).map((x) => x.reps)) };
};
function strength(d, date) {
  const day = d.lifts.filter((l) => l.date === date && workSets(l).length);
  if (day.every((l) => l.loose)) return null;
  const compared = day.flatMap((l) => {
    const old = d.lifts.filter((x) => x.exerciseId === l.exerciseId && x.date < date && workSets(x).length).sort((a, b) => b.date.localeCompare(a.date))[0];
    return old && !l.bodyweight ? [{ name: name(l.exerciseName), now: best(l), old: best(old) }] : [];
  });
  const more = compared.filter(({ now, old }) => now.weight > old.weight && now.reps >= old.reps || now.weight >= old.weight && now.reps > old.reps).sort((a, b) => b.now.weight / b.old.weight - a.now.weight / a.old.weight);
  const tests = d.tests.filter((t) => t.date === date).flatMap((t) => {
    const old = d.tests.filter((x) => x.exerciseId === t.exerciseId && x.date < date).sort((a, b) => b.date.localeCompare(a.date))[0];
    return old ? [{ name: name(t.exerciseName), now: t.kg, change: t.kg - old.kg }] : [];
  }).sort((a, b) => b.change / b.now - a.change / a.now);
  const notes = [
    ...more.slice(0, 3).map((x) => `${x.name}: ${x.now.reps} keer ${kg(x.now.weight)}, vorige keer ${x.old.reps} keer ${kg(x.old.weight)}`),
    ...tests.slice(0, 3).map((t) => `Krachtmeting ${t.name.toLowerCase()}: ${kg(t.now)}${Math.abs(t.change) < 0.5 ? ", gelijk aan vorige keer" : `, ${kg(Math.abs(t.change))} ${t.change > 0 ? "meer" : "minder"} dan vorige keer`}`)
  ];
  return { part: "strength", label: "Kracht", value: `${plural(day.length, "oefening", "oefeningen")}, ${plural(day.reduce((n2, l) => n2 + workSets(l).length, 0), "set", "sets")}`, notes: notes.length ? notes : compared.length ? ["Nergens zwaarder dan de vorige keer"] : [] };
}
function cardio(a, d) {
  const old = d.activities.filter((x) => x.category === a.category && x.date < a.date && diffDays(a.date, x.date) <= 90 && x.distanceM && x.durationS >= 300).sort((x, y) => y.startedAt.localeCompare(x.startedAt))[0], run = a.category === "run";
  const speed = (x) => x.distanceM ? run ? `${clock(x.durationS / (x.distanceM / 1e3))} per kilometer` : `${dec(x.distanceM / x.durationS * 3.6)} km/u` : null, now = ["run", "ride", "walk"].includes(a.category) ? speed(a) : null, zones = zoneShare([a]);
  return {
    part: "cardio",
    label: CATEGORY_LABEL[a.category] === "Overig" ? a.title ?? a.typeName : CATEGORY_LABEL[a.category],
    value: `${a.distanceM ? `${km(a.distanceM)} in ` : ""}${duration(a.durationS)}`,
    notes: [a.gpsOff ? "Gps werkte niet goed, dus afstand en tempo tellen niet mee" : null, now && `${now}${old ? `, vorige keer ${speed(old)}` : ""}`, zones ? `Hartslag gemiddeld ${a.avgHr ?? "onbekend"}, ${Math.round((1 - zones.above) * 100)}% van de tijd rustig` : a.avgHr ? `Hartslag gemiddeld ${a.avgHr}` : null, a.vo2max ? `VO2 max ${dec(a.vo2max)}` : null].filter((x) => x !== null)
  };
}
function trainingReport(all, date) {
  const d = asOf(all, date), acts = d.activities.filter((a) => a.date === date && a.category !== "strength").sort((a, b) => b.durationS - a.durationS), lift = strength(d, date);
  const enough = acts.reduce((n2, a) => n2 + a.durationS, 0) >= CARDIO_MIN_S, parts = [...lift ? ["strength"] : [], ...enough ? ["cardio"] : []];
  if (!parts.length) return null;
  const main = acts[0]?.category, kind = main === "run" || main === "ride" ? main : "other", won = followed(all, date).slice(0, 2);
  const s = lift ? tipsFor(d, "strength") : [], c = enough ? tipsFor(d, kind).filter((t) => t.key !== "run_more" && t.key !== "run_start") : [], next = lift && enough ? [s[0], c[0]] : [...s, ...c].slice(0, 2);
  return { date, title: lift && enough ? "Je krachttraining en cardio" : lift ? "Je krachttraining" : `Je ${acts.length === 1 && kind === "run" ? "loop" : acts.length === 1 && kind === "ride" ? "rit" : "cardio"}`, parts, results: [...lift ? [lift] : [], ...acts.map((a) => cardio(a, d))], won, next: next.filter((t) => !!t) };
}
function reportPush(r, part) {
  const rows2 = r.results.filter((x) => !part || x.part === part), first = rows2[0] ?? r.results[0];
  const good = r.won[0]?.title ?? first.notes[0];
  return { title: `Verslag van ${dateLong(r.date).split(" ")[0]}: ${first.label.toLowerCase()}`, body: [`${first.value}.`, good && `${good}.`, r.next[0] && `Volgende keer: ${r.next[0].title[0].toLowerCase()}${r.next[0].title.slice(1)}.`].filter(Boolean).join("\n") };
}

// src/lib/domain/inbox.ts
var rows = (v) => Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : [];
var TYPES = new Map(ACTIVITY_TYPES.map((t) => [t.slug, t]));
var LIBRARY = new Map(EXERCISES.map((e) => [e.slug, e]));
var WALK = { minutes: 20, km: 1.5 };
function exercise(m) {
  const e = "name" in m ? null : LIBRARY.get(m.slug);
  return { exerciseId: m.slug, exerciseSlug: m.slug, exerciseName: "name" in m ? m.name : e?.name ?? m.slug, primary: "name" in m ? m.primary : e?.primary ?? [], secondary: "name" in m ? m.secondary : e?.secondary ?? [], compound: e?.compound ?? false, incrementKg: e?.increment ?? 2.5, bodyweight: e?.bodyweight ?? false };
}
function fromInbox(garmin, commit, tz, now = /* @__PURE__ */ new Date(), easyUnder = null) {
  const easy = easyHr(rows(garmin?.zones)), parsed = rows(commit?.workouts).map(parseCommit), sessions = parsed.flatMap((x) => x.session ? [x.session] : []);
  const incoming = [...rows(garmin?.activities).map((a) => toActivity(a, garmin?.details?.[String(a.activityId)], easy)).filter((x) => x !== null), ...parsed.flatMap((x) => x.cardio)];
  const activities = [], kept = [];
  for (const a of incoming) {
    const type = TYPES.get(a.typeSlug) ?? TYPES.get("overig"), one = { id: a.externalId, category: type.category, startedAt: a.startedAt, durationS: a.durationS, distanceM: a.distanceM };
    if (type.daily || type.category === "walk" && !walkCounts(a, WALK) || kept.some((k) => isDuplicate(one, k))) continue;
    kept.push(one);
    activities.push({ ...one, startedAt: a.startedAt.toISOString(), date: dayInZone(a.startedAt, tz), typeId: type.slug, typeName: type.name, icon: type.icon, paceUnit: type.pace ?? null, title: a.title, avgHr: a.avgHr, vo2max: a.vo2max, hrZones: a.hrZones, splits: a.splits, gpsOff: a.gpsOff, elevationM: a.elevationM, source: "", volumeKg: null, setCount: null });
  }
  const lifts = [...sessions].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime()).flatMap((s) => s.exercises.map((e) => ({
    ...exercise(e.machine),
    workoutId: s.externalId,
    activityId: s.externalId,
    date: dayInZone(s.startedAt, tz),
    repMin: null,
    repMax: null,
    targetRir: null,
    sets: e.sets.map((x) => ({ ...x, rir: null, isWarmup: false }))
  })));
  const tests = new Map(rows(commit?.strength).map(parseTest).filter((t) => t !== null).sort((a, b) => a.at.getTime() - b.at.getTime()).map((t) => {
    const e = exercise(t.machine), date = dayInZone(t.at, tz);
    return [`${e.exerciseId}:${date}`, { exerciseId: e.exerciseId, exerciseSlug: e.exerciseSlug, exerciseName: e.exerciseName, date, kg: t.kg }];
  }));
  return { today: dayInZone(now, tz), goal: "muscle", easyHr: easyUnder, activities: withEasy(trusted(activities), easyUnder).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), lifts, tests: [...tests.values()], protein: [], proteinGoal: 0, weights: [], sleep: [], recovery: [] };
}
function stillBusy(commit, now = Date.now()) {
  const left = lastSeen(rows(commit?.workouts)) + REST_MS - now;
  return left > 0 && left <= REST_MS ? left : 0;
}
var message = (r, parts) => ({ date: r.date, parts: r.parts, ...reportPush(r, parts.length === 1 ? parts[0] : void 0), url: `#/verslag?dag=${r.date}` });
function newReports(d, sent, since) {
  const days2 = [...new Set([...d.activities, ...d.lifts].map((x) => x.date))].filter((x) => x >= since && x <= d.today).sort();
  return days2.flatMap((date) => {
    const r = trainingReport(d, date), fresh = r?.parts.filter((p) => !sent[date]?.includes(p)) ?? [];
    return r && fresh.length ? [message(r, fresh)] : [];
  });
}
function lastReport(d) {
  for (const date of [...new Set([...d.activities, ...d.lifts].map((x) => x.date))].filter((x) => x <= d.today).sort().reverse()) {
    const r = trainingReport(d, date);
    if (r) return message(r, r.parts);
  }
  return null;
}
export {
  addDays,
  fromInbox,
  lastReport,
  newReports,
  stillBusy
};
