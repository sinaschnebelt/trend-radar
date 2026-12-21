import "server-only";
import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { schemaBereit, sql } from "./db";
import { entschluesseln } from "./krypto";
import { pruefeSession, SESSION_COOKIE } from "./session";

export const MODELLE = {
  "claude-opus-5-5": "Claude Opus 5.5 (beste Qualität)",
  "claude-sonnet-5-5": "Claude Sonnet 5.5 (ausgewogen)",
  "claude-haiku-5-5": "Claude Haiku 5.5 (am günstigsten)",
} as const;
export type Modell = keyof typeof MODELLE;
export const istModell = (m: string): m is Modell => m in MODELLE;

export interface Nutzer {
  id: string;
  email: string;
  passwort_hash: string;
  api_key_enc: string | null;
  api_key_vorschau: string | null;
  modell: Modell;
}

export async function nutzerPerEmail(email: string): Promise<Nutzer | null> {
  await schemaBereit();
  const rows = await sql()`SELECT * FROM nutzer WHERE email = ${email.toLowerCase()}`;
  return (rows[0] as Nutzer) ?? null;
}

export async function nutzerPerId(id: string): Promise<Nutzer | null> {
  await schemaBereit();
  const rows = await sql()`SELECT * FROM nutzer WHERE id = ${id}`;
  return (rows[0] as Nutzer) ?? null;
}

export async function nutzerAnlegen(email: string, passwortHash: string): Promise<string> {
  await schemaBereit();
  const id = randomUUID();
  await sql()`INSERT INTO nutzer (id, email, passwort_hash) VALUES (${id}, ${email.toLowerCase()}, ${passwortHash})`;
  return id;
}

export async function apiKeySpeichern(id: string, keyEnc: string | null, vorschau: string | null) {
  await sql()`UPDATE nutzer SET api_key_enc = ${keyEnc}, api_key_vorschau = ${vorschau} WHERE id = ${id}`;
}

export async function modellSpeichern(id: string, modell: Modell) {
  await sql()`UPDATE nutzer SET modell = ${modell} WHERE id = ${id}`;
}

export async function nutzerLoeschen(id: string) {
  await sql()`DELETE FROM nutzer WHERE id = ${id}`;
}

/** Alle Nutzer, die einen API-Key hinterlegt haben (für den Wochenlauf). */
export async function nutzerMitKey(): Promise<Nutzer[]> {
  await schemaBereit();
  return (await sql()`SELECT * FROM nutzer WHERE api_key_enc IS NOT NULL`) as Nutzer[];
}

export function apiKeyVon(n: Nutzer): string | null {
  return n.api_key_enc ? entschluesseln(n.api_key_enc) : null;
}

/** Aktuell angemeldeter Nutzer; leitet zum Login, wenn keiner da ist. */
export async function aktuellerNutzer(): Promise<Nutzer> {
  const id = await pruefeSession((await cookies()).get(SESSION_COOKIE)?.value);
  const n = id ? await nutzerPerId(id) : null;
  if (!n) redirect("/login");
  return n;
}
