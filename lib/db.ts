import "server-only";
import { neon } from "@neondatabase/serverless";

/** Postgres (z. B. Neon über den Vercel Marketplace). Die Integration setzt DATABASE_URL. */
const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Zeile = Record<string, any>;
type Abfrage = (teile: TemplateStringsArray, ...werte: unknown[]) => Promise<Zeile[]>;

let verbindung: Abfrage | null = null;

/** Baut aus den Template-Teilen einen Text mit Platzhaltern $1, $2, … */
function mitPlatzhaltern(teile: TemplateStringsArray): string {
  let text = teile[0];
  for (let i = 1; i < teile.length; i++) text += "$" + i + teile[i];
  return text;
}

/**
 * Tagged-Template-Abfrage: sql()`SELECT … WHERE id = ${id}` (Werte werden sicher als Parameter übergeben).
 * Online: Neon-HTTP-Treiber. Lokal (localhost): normales Postgres über das Paket "pg".
 */
export function sql(): Abfrage {
  if (!url) throw new Error("DATABASE_URL ist nicht gesetzt. Verbinde in Vercel eine Neon-Datenbank.");
  if (verbindung) return verbindung;
  if (/@(localhost|127\.0\.0\.1)[:/]/.test(url)) {
    verbindung = async (teile, ...werte) => {
      const { Pool } = await import("pg");
      const g = globalThis as { __pgPool?: InstanceType<typeof Pool> };
      g.__pgPool ??= new Pool({ connectionString: url });
      return (await g.__pgPool.query(mitPlatzhaltern(teile), werte)).rows;
    };
  } else {
    const n = neon(url);
    verbindung = (teile, ...werte) => n(teile, ...werte) as Promise<Zeile[]>;
  }
  return verbindung;
}

let bereit: Promise<void> | null = null;

/** Legt die Tabellen beim ersten Zugriff an. */
export function schemaBereit(): Promise<void> {
  bereit ??= (async () => {
    const q = sql();
    await q`CREATE TABLE IF NOT EXISTS nutzer (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      passwort_hash TEXT NOT NULL,
      api_key_enc TEXT,
      api_key_vorschau TEXT,
      modell TEXT NOT NULL DEFAULT 'claude-opus-5-5',
      erstellt TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await q`CREATE TABLE IF NOT EXISTS themen (
      id TEXT PRIMARY KEY,
      nutzer_id TEXT NOT NULL REFERENCES nutzer(id) ON DELETE CASCADE,
      daten JSONB NOT NULL
    )`;
    await q`CREATE TABLE IF NOT EXISTS berichte (
      nutzer_id TEXT NOT NULL REFERENCES nutzer(id) ON DELETE CASCADE,
      datum TEXT NOT NULL,
      daten JSONB NOT NULL,
      PRIMARY KEY (nutzer_id, datum)
    )`;
  })().catch((e) => {
    bereit = null;
    throw e;
  });
  return bereit;
}
