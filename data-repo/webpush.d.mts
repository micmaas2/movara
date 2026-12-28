export function versleutel(tekst: string, keys: { p256dh: string; auth: string }, test?: { salt?: Buffer; sleutel?: Buffer }): Buffer;
export function bewijs(endpoint: string, jwk: JsonWebKey, nu?: number): string;
