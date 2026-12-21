"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { ladeThemen, speichereThemen } from "@/lib/store";
import type { Plattform, Thema } from "@/lib/types";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function themaAnlegen(formData: FormData) {
  const name = text(formData, "thema");
  if (!name) return;
  const plattformen = formData.getAll("plattformen").map(String) as Plattform[];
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
  const { themen, sha } = await ladeThemen();
  await speichereThemen([...themen, neu], `Thema hinzugefügt: ${name}`, sha);
  revalidatePath("/");
}

export async function themaUmschalten(id: string) {
  const { themen, sha } = await ladeThemen();
  const t = themen.find((x) => x.id === id);
  if (!t) return;
  t.aktiv = !t.aktiv;
  await speichereThemen(themen, `Thema ${t.aktiv ? "aktiviert" : "pausiert"}: ${t.thema}`, sha);
  revalidatePath("/");
}

export async function themaLoeschen(id: string) {
  const { themen, sha } = await ladeThemen();
  const t = themen.find((x) => x.id === id);
  if (!t) return;
  await speichereThemen(themen.filter((x) => x.id !== id), `Thema gelöscht: ${t.thema}`, sha);
  revalidatePath("/");
}
