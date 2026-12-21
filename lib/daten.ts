import "server-only";
import { MULTI_USER } from "./modus";
import { schemaBereit, sql } from "./db";
import * as repo from "./store";
import type { Bericht, Thema } from "./types";

/**
 * Eine Schnittstelle für beide Modi. nutzerId wird nur im Mehrbenutzer-Modus gebraucht.
 * Einzelmodus -> GitHub-Repo (lib/store.ts), Mehrbenutzer -> Postgres.
 */

export async function ladeThemen(nutzerId?: string): Promise<Thema[]> {
  if (!MULTI_USER) return (await repo.ladeThemen()).themen;
  await schemaBereit();
  const rows = await sql()`SELECT daten FROM themen WHERE nutzer_id = ${nutzerId!} ORDER BY daten->>'erstellt'`;
  return rows.map((r) => r.daten as Thema);
}

export async function themaHinzufuegen(thema: Thema, nutzerId?: string) {
  if (!MULTI_USER) {
    const { themen, sha } = await repo.ladeThemen();
    return repo.speichereThemen([...themen, thema], `Thema hinzugefügt: ${thema.thema}`, sha);
  }
  await schemaBereit();
  await sql()`INSERT INTO themen (id, nutzer_id, daten) VALUES (${thema.id}, ${nutzerId!}, ${JSON.stringify(thema)})`;
}

export async function themaUmschalten(id: string, nutzerId?: string) {
  if (!MULTI_USER) {
    const { themen, sha } = await repo.ladeThemen();
    const t = themen.find((x) => x.id === id);
    if (!t) return;
    t.aktiv = !t.aktiv;
    return repo.speichereThemen(themen, `Thema ${t.aktiv ? "aktiviert" : "pausiert"}: ${t.thema}`, sha);
  }
  await sql()`UPDATE themen SET daten = jsonb_set(daten, '{aktiv}', to_jsonb(NOT (daten->>'aktiv')::boolean))
              WHERE id = ${id} AND nutzer_id = ${nutzerId!}`;
}

export async function themaLoeschen(id: string, nutzerId?: string) {
  if (!MULTI_USER) {
    const { themen, sha } = await repo.ladeThemen();
    const t = themen.find((x) => x.id === id);
    if (!t) return;
    return repo.speichereThemen(themen.filter((x) => x.id !== id), `Thema gelöscht: ${t.thema}`, sha);
  }
  await sql()`DELETE FROM themen WHERE id = ${id} AND nutzer_id = ${nutzerId!}`;
}

export async function listeBerichte(nutzerId?: string): Promise<string[]> {
  if (!MULTI_USER) return repo.listeBerichte();
  await schemaBereit();
  const rows = await sql()`SELECT datum FROM berichte WHERE nutzer_id = ${nutzerId!} ORDER BY datum DESC`;
  return rows.map((r) => r.datum as string);
}

export async function ladeBericht(datum: string, nutzerId?: string): Promise<Bericht | null> {
  if (!MULTI_USER) return repo.ladeBericht(datum);
  await schemaBereit();
  const rows = await sql()`SELECT daten FROM berichte WHERE nutzer_id = ${nutzerId!} AND datum = ${datum}`;
  return (rows[0]?.daten as Bericht) ?? null;
}

export async function speichereBericht(bericht: Bericht, nutzerId: string) {
  await schemaBereit();
  await sql()`INSERT INTO berichte (nutzer_id, datum, daten) VALUES (${nutzerId}, ${bericht.datum}, ${JSON.stringify(bericht)})
              ON CONFLICT (nutzer_id, datum) DO UPDATE SET daten = EXCLUDED.daten`;
}
