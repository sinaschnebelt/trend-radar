import "server-only";
import { trendCheck } from "./agent";
import { ladeThemen, speichereBericht } from "./daten";
import { apiKeyVon, type Nutzer } from "./nutzer";

/** Ein Trend-Lauf für eine Person: aktive Themen holen, Agent fragen, Bericht speichern. */
export async function laufFuer(n: Nutzer): Promise<"fertig" | "keine-themen" | "kein-key"> {
  const key = apiKeyVon(n);
  if (!key) return "kein-key";
  const heute = new Date().toISOString().slice(0, 10);
  const themen = (await ladeThemen(n.id)).filter((t) => t.aktiv && t.startdatum <= heute);
  if (themen.length === 0) return "keine-themen";
  const bericht = await trendCheck(key, n.modell, themen);
  await speichereBericht(bericht, n.id);
  return "fertig";
}
