import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Modell } from "./nutzer";
import type { Bericht, Plattform, Thema } from "./types";

/**
 * Der Trend-Agent für den Mehrbenutzer-Modus, über die Claude API mit dem Key der jeweiligen Person.
 * Schritt 1: Recherche mit dem Websuche-Tool (Claude entscheidet selbst, was es sucht).
 * Schritt 2: Die Notizen werden in das feste Berichtsformat (JSON) übertragen.
 */

const TrendSchema = z.object({
  name: z.string(),
  beschreibung: z.string(),
  hashtags: z.array(z.string()),
  sound: z.string().optional(),
  beispielLinks: z.array(z.string()),
  quellen: z.array(z.string()),
  videoIdee: z.string(),
});

const BerichtSchema = z.object({
  zusammenfassung: z.string(),
  themen: z.array(
    z.object({
      themaId: z.string(),
      thema: z.string(),
      tiktok: z.array(TrendSchema),
      youtube: z.array(TrendSchema),
    }),
  ),
});

const SYSTEM = `Du bist ein Trend-Rechercheur für Kurzvideos auf TikTok und YouTube Shorts.
Du recherchierst ausschließlich mit der Websuche und erfindest nichts: Jeder Trend braucht mindestens eine echte, aktuelle Quelle (URL), die du gefunden hast.
Prüfe das Datum der Quellen. Nimm nur Trends, die in den letzten 7 Tagen aktuell waren. Lieber weniger Trends als unbelegte.
Schreibe alles auf Deutsch.`;

// Server-seitiger Ausweich-Mechanismus bei Ablehnungen; für Haiku nicht verfügbar.
const mitFallback = (modell: Modell) =>
  modell === "claude-haiku-5-5"
    ? {}
    : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };

function auftrag(themen: Thema[], heute: string): string {
  const liste = themen
    .map(
      (t) =>
        `- id ${t.id}: „${t.thema}“ · Land ${t.land}, Sprache ${t.sprache} · Plattformen: ${t.plattformen.join(", ")}` +
        (t.notiz ? ` · Notiz: ${t.notiz}` : ""),
    )
    .join("\n");
  return `Heute ist ${heute}. Finde für jedes dieser Themen bis zu 5 aktuelle Trends pro gewählter Plattform:

${liste}

Suche auf Deutsch und Englisch (z. B. „TikTok Trends diese Woche <Thema>“, „YouTube Shorts trending <topic> <Monat Jahr>“, „virale Sounds TikTok <Monat Jahr>“).
Halte pro Trend fest: Name, was in den Videos passiert, Hashtags, Sound (falls Sound-Trend), Beispiel-Links (nur wenn gefunden), Quellen-URLs und eine konkrete Video-Idee, wie man den Trend für das Thema nutzen kann.
Schließe mit 2–3 Sätzen Zusammenfassung der Woche.`;
}

export async function trendCheck(apiKey: string, modell: Modell, themen: Thema[]): Promise<Bericht> {
  const client = new Anthropic({ apiKey });
  const heute = new Date().toISOString().slice(0, 10);

  // Schritt 1: Recherche. Die Websuche läuft auf Anthropics Servern; bei "pause_turn" geht es weiter.
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: auftrag(themen, heute) }];
  let antwort: Anthropic.Beta.BetaMessage | undefined;
  for (let runde = 0; runde < 5; runde++) {
    antwort = await client.beta.messages.create({
      model: modell,
      max_tokens: 16000,
      system: SYSTEM,
      output_config: { effort: "medium" },
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 8 * themen.length }],
      messages,
      ...mitFallback(modell),
    });
    if (antwort.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: antwort.content });
  }
  if (!antwort) throw new Error("Keine Antwort von Claude.");
  if (antwort.stop_reason === "refusal") throw new Error("Claude hat die Recherche abgelehnt.");

  const notizen = antwort.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  if (!notizen.trim()) throw new Error("Die Recherche hat keinen Text geliefert.");

  // Schritt 2: in das Berichtsformat übertragen (Structured Outputs, ohne Websuche).
  const formatiert = await client.beta.messages.parse({
    model: modell,
    max_tokens: 16000,
    output_config: { effort: "low", format: betaZodOutputFormat(BerichtSchema) },
    messages: [
      {
        role: "user",
        content: `Übertrage diese Recherche-Notizen vollständig in das vorgegebene Format. Erfinde nichts dazu; lass Felder leer, wenn die Notizen nichts hergeben. Verwende genau diese Themen-IDs: ${themen
          .map((t) => `${t.id} = ${t.thema}`)
          .join(", ")}.\n\n${notizen}`,
      },
    ],
    ...mitFallback(modell),
  });
  const daten = formatiert.parsed_output;
  if (!daten) throw new Error("Der Bericht konnte nicht ins Format gebracht werden.");

  return {
    datum: heute,
    zusammenfassung: daten.zusammenfassung,
    themen: daten.themen.map((t) => {
      const thema = themen.find((x) => x.id === t.themaId);
      const trends: Partial<Record<Plattform, z.infer<typeof TrendSchema>[]>> = {};
      for (const p of thema?.plattformen ?? ["tiktok", "youtube"]) trends[p] = t[p];
      return { themaId: t.themaId, thema: thema?.thema ?? t.thema, trends };
    }),
  };
}

/** Prüft einen Key mit einer winzigen Anfrage, bevor er gespeichert wird. */
export async function keyPruefen(apiKey: string): Promise<string | null> {
  try {
    await new Anthropic({ apiKey }).models.list({ limit: 1 });
    return null;
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return "Der API-Key ist ungültig.";
    if (e instanceof Anthropic.PermissionDeniedError) return "Der API-Key hat keine Berechtigung.";
    if (e instanceof Anthropic.APIError) return `Claude API meldet Fehler ${e.status}.`;
    return "Claude API nicht erreichbar.";
  }
}
