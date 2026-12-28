// Stuurt een pushmelding naar je telefoon (Web Push, RFC 8291 en 8292). De inhoud is versleuteld voor je telefoon:
// de meldingsdienst van de browser geeft hem door, maar kan hem niet lezen.
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from "node:crypto";

const b64 = (b) => Buffer.from(b).toString("base64url"), from = (t) => Buffer.from(t, "base64url");

/** `test` legt sleutel en zout vast, alleen om tegen het voorbeeld uit de RFC te kunnen toetsen. */
export function versleutel(tekst, { p256dh, auth }, test = {}) {
  const ecdh = createECDH("prime256v1"), salt = test.salt ?? randomBytes(16);
  if (test.sleutel) ecdh.setPrivateKey(test.sleutel); else ecdh.generateKeys();
  const mine = ecdh.getPublicKey(), theirs = from(p256dh), hkdf = (ikm, s, info, n) => Buffer.from(hkdfSync("sha256", ikm, s, info, n));
  const ikm = hkdf(ecdh.computeSecret(theirs), from(auth), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, mine]), 32);
  const c = createCipheriv("aes-128-gcm", hkdf(ikm, salt, "Content-Encoding: aes128gcm\0", 16), hkdf(ikm, salt, "Content-Encoding: nonce\0", 12));
  const size = Buffer.alloc(4); size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([mine.length]), mine, c.update(Buffer.concat([Buffer.from(tekst), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}

export function bewijs(endpoint, jwk, nu = Date.now()) {
  // Het contactadres is verplicht. Dit is bewust geen adres van jou.
  const kop = b64(JSON.stringify({ typ: "JWT", alg: "ES256" })), claim = b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(nu / 1000) + 12 * 3600, sub: "https://github.com/features/actions" }));
  const handtekening = sign("sha256", Buffer.from(`${kop}.${claim}`), { key: createPrivateKey({ key: jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" });
  return `vapid t=${kop}.${claim}.${b64(handtekening)}, k=${b64(Buffer.concat([Buffer.from([4]), from(jwk.x), from(jwk.y)]))}`;
}

/** Geeft "ok", "weg" als je telefoon geen meldingen meer wil, of "fout". */
export async function stuur({ abonnement, sleutel }, bericht) {
  const { endpoint, keys } = abonnement;
  if (new URL(endpoint).protocol !== "https:" && !process.env.MELD_TEST) throw new Error("Geen veilig adres");
  const r = await fetch(endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000), headers: { Authorization: bewijs(endpoint, sleutel), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" }, body: versleutel(JSON.stringify(bericht), keys) });
  if (r.ok) return "ok";
  console.log(`De meldingsdienst gaf code ${r.status}.`);
  return r.status === 404 || r.status === 410 ? "weg" : "fout";
}
