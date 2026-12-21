"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import * as daten from "@/lib/daten";
import { MULTI_USER } from "@/lib/modus";
import { aktuellerNutzer } from "@/lib/nutzer";
import type { Plattform, Thema } from "@/lib/types";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** Im Mehrbenutzer-Modus die ID der angemeldeten Person, sonst undefined. */
async function nutzerId(): Promise<string | undefined> {
  return MULTI_USER ? (await aktuellerNutzer()).id : undefined;
}

export async function themaAnlegen(formData: FormData) {
  const name = text(formData, "thema");
  if (!name) return;
  const plattformen = formData
    .getAll("plattformen")
    .map(String)
    .filter((p): p is Plattform => p === "tiktok" || p === "youtube");
  const neu: Thema = {
    id: randomUUID().slice(0, 8),
    thema: name,
    land: text(formData, "land") || "Deutschland",
    sprache: text(formData, "sprache") || "Deutsch",
    plattformen: plattformen.length ? plattformen : ["tiktok", "youtube"],
    startdatum: text(formData, "startdatum") || new Date().toISOString().slice(0, 10),
    notiz: text(formData, "notiz"),
    aktiv: true,
    erstellt: new Date().toISOString(),
  };
  await daten.themaHinzufuegen(neu, await nutzerId());
  revalidatePath("/");
}

export async function themaUmschalten(id: string) {
  await daten.themaUmschalten(id, await nutzerId());
  revalidatePath("/");
}

export async function themaLoeschen(id: string) {
  await daten.themaLoeschen(id, await nutzerId());
  revalidatePath("/");
}
