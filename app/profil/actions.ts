"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Anthropic from "@anthropic-ai/sdk";
import { keyPruefen } from "@/lib/agent";
import { keyVorschau, verschluesseln } from "@/lib/krypto";
import { laufFuer } from "@/lib/lauf";
import { aktuellerNutzer, apiKeySpeichern, istModell, modellSpeichern, nutzerLoeschen } from "@/lib/nutzer";
import { SESSION_COOKIE } from "@/lib/session";

export type Meldung = { ok: boolean; text: string } | null;

export async function keySpeichern(_: Meldung, formData: FormData): Promise<Meldung> {
  const n = await aktuellerNutzer();
  const key = String(formData.get("key") ?? "").trim();
  if (!key.startsWith("sk-ant-")) return { ok: false, text: "Ein Claude-API-Key beginnt mit „sk-ant-“." };
  const fehler = await keyPruefen(key);
  if (fehler) return { ok: false, text: fehler };
  await apiKeySpeichern(n.id, verschluesseln(key), keyVorschau(key));
  revalidatePath("/profil");
  return { ok: true, text: "Key geprüft und verschlüsselt gespeichert." };
}

export async function keyEntfernen() {
  const n = await aktuellerNutzer();
  await apiKeySpeichern(n.id, null, null);
  revalidatePath("/profil");
}

export async function modellWaehlen(formData: FormData) {
  const n = await aktuellerNutzer();
  const m = String(formData.get("modell") ?? "");
  if (istModell(m)) await modellSpeichern(n.id, m);
  revalidatePath("/profil");
}

export async function jetztSuchen(_: Meldung): Promise<Meldung> {
  const n = await aktuellerNutzer();
  try {
    const ergebnis = await laufFuer(n);
    if (ergebnis === "kein-key") return { ok: false, text: "Bitte zuerst einen API-Key speichern." };
    if (ergebnis === "keine-themen") return { ok: false, text: "Du hast keine aktiven Themen." };
    revalidatePath("/");
    return { ok: true, text: "Fertig! Der neue Bericht steht auf der Startseite." };
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return { ok: false, text: "Zu viele Anfragen, bitte später nochmal." };
    if (e instanceof Anthropic.APIError) {
      return { ok: false, text: `Claude API meldet Fehler ${e.status}. Prüfe Key und Guthaben in der Claude Console.` };
    }
    return { ok: false, text: e instanceof Error ? e.message : "Unbekannter Fehler." };
  }
}

export async function kontoLoeschen(formData: FormData) {
  if (formData.get("sicher") !== "ja") return;
  const n = await aktuellerNutzer();
  await nutzerLoeschen(n.id);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
