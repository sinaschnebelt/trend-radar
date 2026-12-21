export const AUTH_COOKIE = "tr_auth";

/** Leitet aus dem Passwort einen Cookie-Wert ab, damit das Passwort selbst nie im Browser liegt. */
export async function tokenFuer(passwort: string): Promise<string> {
  const daten = new TextEncoder().encode(`trend-radar:${passwort}`);
  const hash = await crypto.subtle.digest("SHA-256", daten);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
