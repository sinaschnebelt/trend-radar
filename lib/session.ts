/** Signierte Login-Cookies für den Mehrbenutzer-Modus. Läuft auch im Proxy (nur Web-Crypto). */
export const SESSION_COOKIE = "tr_session";

async function hmac(text: string): Promise<string> {
  const geheimnis = process.env.SESSION_SECRET;
  if (!geheimnis) throw new Error("SESSION_SECRET ist nicht gesetzt.");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(geheimnis),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sessionWert(nutzerId: string): Promise<string> {
  return `${nutzerId}.${await hmac(nutzerId)}`;
}

/** Liefert die Nutzer-ID, wenn das Cookie echt ist, sonst null. */
export async function pruefeSession(wert?: string): Promise<string | null> {
  if (!wert) return null;
  const punkt = wert.lastIndexOf(".");
  if (punkt < 1) return null;
  const id = wert.slice(0, punkt);
  const sig = wert.slice(punkt + 1);
  const erwartet = await hmac(id);
  if (sig.length !== erwartet.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ erwartet.charCodeAt(i);
  return diff === 0 ? id : null;
}
