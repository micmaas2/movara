import { mkdir, readFile, writeFile } from "node:fs/promises";

/** Wat er de vorige keer is klaargezet, of null. */
export const vorige = (naam) => readFile(`inbox/${naam}.json`, "utf8").then(JSON.parse).catch(() => null);

/**
 * Zet het opgehaalde klaar in inbox/. Is er niets nieuws, dan blijft het bestand zoals het was: dan hoeft de app het ook
 * niet opnieuw in te lezen. Gaat het ophalen mis, dan blijven de gegevens van de vorige keer staan met de fout erbij.
 */
export async function bewaar(naam, out) {
  // Een geslaagde beurt telt ook als er niets nieuws was. Zo ziet de app wanneer er voor het laatst gekeken is.
  if (!out.error) { await mkdir("inbox", { recursive: true }); await writeFile("inbox/laatst.json", JSON.stringify({ ...(await vorige("laatst")), [naam]: out.at })); }
  const file = `inbox/${naam}.json`, old = await vorige(naam);
  const next = out.error && old ? { ...old, at: out.at, error: out.error } : out, zonderTijd = (x) => JSON.stringify({ ...x, at: null });
  if (old && zonderTijd(old) === zonderTijd(next)) { console.log("Niets nieuws."); return; }
  await mkdir("inbox", { recursive: true });
  await writeFile(file, JSON.stringify(next, null, 1));
}
