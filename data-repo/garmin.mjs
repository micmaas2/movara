// Haalt je eigen activiteiten en slaap op bij Garmin en zet ze klaar voor Movara. Draait via GitHub Actions.
import { bewaar, vorige } from "./bewaar.mjs";
import { readFit, unzip } from "./fit.mjs";

const KEY = process.env.GARMIN_PERSONAL_API_KEY?.trim(), DAYS = Math.min(1825, Math.max(1, Number(process.env.DAGEN) || 365));
const BASE = process.env.GARMIN_PERSONAL_API_BASE_URL || "https://personal.connectapi.garmin.com";
if (!KEY) { console.log("Geen GARMIN_PERSONAL_API_KEY ingesteld, niets te doen."); process.exit(0); }

const day = (ago) => new Date(Date.now() - ago * 86_400_000).toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
/** Garmin is soms even overbelast (5xx). Dan nog twee keer proberen, met wat rust ertussen. */
async function request(path, init, bytes = false, tries = 3) {
  const r = await fetch(BASE + path, { ...init, signal: AbortSignal.timeout(30_000) });
  if (r.status >= 500 && tries > 1) { await new Promise((ok) => setTimeout(ok, (4 - tries) * 5_000)); return request(path, init, bytes, tries - 1); }
  if (r.ok) return bytes ? Buffer.from(await r.arrayBuffer()) : r.text();
  throw new Error([401, 403].includes(r.status) ? "Garmin weigert de sleutel. Maak een nieuwe aan in Garmin Connect." : `Garmin gaf foutcode ${r.status}.`);
}
const list = (x) => (Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x).find(Array.isArray) ?? [] : []);

const out = { at: new Date().toISOString(), activities: [], nights: [], rest: {}, days: {}, details: {}, zones: [], weights: [] };
/** Je naam en profielfoto heeft Movara niet nodig. */
const anonymous = (a) => Object.fromEntries(Object.entries(a).filter(([k]) => !/^owner/.test(k)));
try {
  const token = (await request("/personalapitoken-service/personal-api/personal-api-key/token", { method: "POST", headers: { Accept: "*/*", Authorization: `ApiKey ${KEY}` } })).trim();
  const get = async (path) => { const t = await request(path, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }); const d = t ? JSON.parse(t) : null; if (!list(d).length) console.log(`Leeg antwoord van ${path.split("?")[0]}: ${d && typeof d === "object" ? `velden ${Object.keys(d).join(", ") || "geen"}` : "niets"}`); return list(d); };
  for (let start = 0; start < 2000; start += 100) {
    const page = await get(`/activitylist-service/activities/search/activities?start=${start}&limit=100&startDate=${day(DAYS)}&endDate=${day(0)}`);
    out.activities.push(...page.map(anonymous));
    if (page.length < 100) break;
  }
  // Garmin geeft slaap per vier weken.
  for (let end = 0; end < DAYS; end += 28) out.nights.push(...await get(`/sleep-service/sleep/dailySleepSummariesByDate?startDate=${day(Math.min(DAYS, end + 27))}&endDate=${day(end)}`));
  const old = (await vorige("garmin")) ?? {};
  // Wat eerder is opgehaald blijft staan. De laatste dagen kunnen nog veranderen.
  out.rest = { ...old.rest };
  out.days = { ...old.days };
  /** De nieuwste periode altijd, een oudere alleen als daar nog niets van is. Zo vult een onderbroken ronde zich de volgende keer aan. */
  const periods = (n, has) => { const all = []; for (let end = 0; end < DAYS; end += n) { const to = Math.min(DAYS, end + n - 1); if (!end || !Array.from({ length: to - end + 1 }, (_, i) => day(end + i)).some(has)) all.push([day(to), day(end)]); } return all; };
  const put = (date, x) => { out.days[date] = { ...out.days[date], ...x }; };
  try {
    for (const [from, to] of periods(14, (d) => out.rest[d] && out.days[d]?.stress !== undefined)) for (const d of await get(`/usersummary-service/v2/dailysummaries?startDate=${from}&endDate=${to}`)) if (d.calendarDate) {
      if (d.heartRate?.restingValue) out.rest[d.calendarDate] = d.heartRate.restingValue;
      put(d.calendarDate, { stress: d.stress?.avgLevel ?? null, stressHigh: Math.round((d.stress?.highStressDurationInMillis ?? 0) / 60_000) });
    }
  } catch (e) { console.log(`Rusthartslag en stress niet opgehaald. ${e.message}`); }
  // Body Battery: per dag een paar punten van [tijd, stand], hooguit 28 dagen per keer.
  try {
    for (const [from, to] of periods(28, (d) => out.days[d]?.battery)) for (const d of await get(`/wellness-service/wellness/bodyBattery/reports/daily?startDate=${from}&endDate=${to}`)) {
      const names = (d.bodyBatteryValueDescriptorDTOList ?? []).map((x) => x.bodyBatteryValueDescriptorKey), t = Math.max(0, names.indexOf("timestamp")), l = names.includes("bodyBatteryLevel") ? names.indexOf("bodyBatteryLevel") : 1;
      if (d.date && d.bodyBatteryValuesArray?.length) put(d.date, { battery: d.bodyBatteryValuesArray.map((p) => [p[t], p[l]]) });
    }
  } catch (e) { console.log(`Body Battery niet opgehaald. ${e.message}`); }
  try { out.zones = await get("/biometric-service/heartRateZones/v2"); } catch (e) { out.zones = old.zones ?? []; console.log(`Hartslagzones niet opgehaald. ${e.message}`); }
  // Gewicht, per dag de laatste meting. Garmin rekent in grammen.
  const kilos = new Map((old.weights ?? []).map((w) => [w.date, w]));
  try {
    for (const [from, to] of periods(28, (d) => kilos.has(d))) for (const d of await get(`/weight-service/weight/range/${from}/${to}?includeAll=true`)) {
      const w = d.latestWeight;
      if (w?.calendarDate && w.weight > 0) kilos.set(w.calendarDate, { date: w.calendarDate, kg: Math.round(w.weight / 10) / 100, fat: w.bodyFat ?? null });
    }
  } catch (e) { console.log(`Gewicht niet opgehaald. ${e.message}`); }
  out.weights = [...kilos.values()].sort((a, b) => a.date.localeCompare(b.date));
  // Per activiteit één keer het bestand van het horloge. Gaat het mis, dan proberen we het de volgende keer weer.
  let left = 60;
  for (const a of out.activities) {
    const id = a.activityId, done = old.details?.[id];
    if (done) out.details[id] = done;
    // Bestanden van voor de tijd per hartslag lezen we één keer opnieuw.
    if ((done && "beats" in done) || a.manualActivity || !a.distance || left-- <= 0) continue;
    try { out.details[id] = readFit(unzip(await request(`/download-service/files/activity/${id}`, { headers: { Accept: "*/*", Authorization: `Bearer ${token}` } }, true))); }
    catch (e) { console.log(`Bestand van een activiteit niet gelezen: ${e.message}`); }
  }
} catch (e) {
  out.error = /^Garmin /.test(e.message) ? e.message : "Garmin is niet bereikbaar. De repo probeert het later opnieuw.";
}
await bewaar("garmin", out);
console.log(out.error ?? `${out.activities.length} activiteiten en ${out.nights.length} nachten opgehaald. ${Object.keys(out.rest).length} dagen rusthartslag, ${Object.values(out.days).filter((d) => d.stress != null).length} dagen stress, ${Object.values(out.days).filter((d) => d.battery).length} dagen Body Battery, ${out.weights.length} dagen gewicht, ${Object.keys(out.details).length} bestanden.`);
