// Maakt een kort verslag van elke nieuwe training en stuurt dat als melding. Doet niets zolang meldingen in Movara uit staan.
import { execFileSync } from "node:child_process";
import { readFile, rm, writeFile } from "node:fs/promises";
import { vorige } from "./bewaar.mjs";
import { addDays, fromInbox, lastReport, lastStrengthEnd, newReports } from "./verslag.mjs";
import { stuur } from "./webpush.mjs";

const TOESTEL = "meldingen/toestel.json", STAND = "meldingen/stand.json", RUST = 10 * 60_000;
const lees = (f) => readFile(f, "utf8").then(JSON.parse).catch(() => null);
const git = (...a) => execFileSync("git", a, { stdio: "ignore" });
function vastleggen(tekst) {
  if (process.env.MELD_TEST) return;
  git("add", "-A", "inbox", "meldingen");
  try { git("diff", "--cached", "--quiet"); return; } catch { /* er is iets veranderd */ }
  git("commit", "-m", tekst); git("pull", "--rebase"); git("push");
}

const toestel = await lees(TOESTEL);
if (!toestel?.abonnement) { console.log("Meldingen staan uit."); process.exit(0); }
let commit = await vorige("commit");
// Ben je net klaar of nog bezig, wacht dan even en haal nog één keer op. Anders mist het verslag je laatste apparaten.
const wacht = lastStrengthEnd(commit) + RUST - Date.now();
if (wacht > 0 && wacht <= RUST && !process.env.MELD_TEST) {
  console.log(`Net een training gezien. Over ${Math.ceil(wacht / 60_000)} minuten nog een keer kijken.`);
  await new Promise((ok) => setTimeout(ok, wacht));
  try { execFileSync("node", ["commit.mjs"], { stdio: "inherit" }); } catch { console.log("Opnieuw ophalen lukte niet, het verslag gaat uit van wat er al was."); }
  vastleggen("Nieuwe gegevens opgehaald");
  commit = await vorige("commit");
}

const data = fromInbox(await vorige("garmin"), commit, toestel.tijdzone || "Europe/Amsterdam"), vanaf = addDays(data.today, -3);
let stand = await lees(STAND), weg = false;
const klaar = [];
if (stand?.toestel !== toestel.id) {
  // Net aangezet: één melding als bewijs dat het werkt, met het laatste verslag als voorbeeld.
  const r = lastReport(data), nu = Object.fromEntries(newReports(data, {}, vanaf).map((m) => [m.date, m.parts]));
  klaar.push({ m: { title: "Meldingen staan aan", body: r ? `Zo ziet een verslag eruit.\n${r.body}` : "Na je volgende training krijg je hier een kort verslag.", url: r?.url ?? "#/" }, na: { toestel: toestel.id, gemeld: nu } });
} else for (const m of newReports(data, stand.gemeld, vanaf)) klaar.push({ m, na: { ...stand, gemeld: { ...stand.gemeld, [m.date]: m.parts } } });

let n = 0;
for (const { m, na } of klaar) {
  const uit = await stuur(toestel, { title: m.title, body: m.body, url: m.url }).catch((e) => { console.log(`Melden lukte niet: ${e.name}.`); return "fout"; });
  if (uit === "weg") { weg = true; break; }
  if (uit === "fout") break;
  n++; stand = { ...na, gemeld: { ...stand?.gemeld, ...na.gemeld } };
}
if (stand) { stand.gemeld = Object.fromEntries(Object.entries(stand.gemeld).filter(([d]) => d >= addDays(data.today, -14))); if (n) await writeFile(STAND, JSON.stringify(stand, null, 1)); }
// Je telefoon kent dit adres niet meer. Movara meldt zich opnieuw aan zodra je de app opent.
if (weg) await rm(TOESTEL);
console.log(`${n} ${n === 1 ? "melding" : "meldingen"} verstuurd.`);
vastleggen("Meldingen bijgewerkt");
