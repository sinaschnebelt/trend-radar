import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Bericht, Thema } from "./types";

/**
 * Datenablage: das GitHub-Repo selbst.
 * - Auf Vercel (GITHUB_TOKEN gesetzt) wird über die GitHub-API gelesen und geschrieben.
 * - Lokal ohne Token werden die Dateien im Ordner data/ benutzt.
 */
const TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPO ?? "sinaschnebelt/trend-radar";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const LOKAL = !TOKEN;

const THEMEN_PFAD = "data/topics.json";
const BERICHTE_ORDNER = "data/reports";

/** Lokaler Pfad, fest auf den Ordner data/ begrenzt */
const lokal = (pfad: string) => path.join(process.cwd(), "data", pfad.replace(/^data\//, ""));

async function gh(pfad: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/${pfad}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers ?? {}),
    },
  });
  return res;
}

async function leseDatei(pfad: string): Promise<{ inhalt: string; sha?: string } | null> {
  if (LOKAL) {
    try {
      return { inhalt: await fs.readFile(lokal(pfad), "utf8") };
    } catch {
      return null;
    }
  }
  const res = await gh(`contents/${pfad}?ref=${BRANCH}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub-Lesefehler ${res.status} für ${pfad}`);
  const json = await res.json();
  return { inhalt: Buffer.from(json.content, "base64").toString("utf8"), sha: json.sha };
}

async function schreibeDatei(pfad: string, inhalt: string, nachricht: string, sha?: string) {
  if (LOKAL) {
    await fs.writeFile(lokal(pfad), inhalt, "utf8");
    return;
  }
  const res = await gh(`contents/${pfad}`, {
    method: "PUT",
    body: JSON.stringify({
      message: nachricht,
      content: Buffer.from(inhalt, "utf8").toString("base64"),
      branch: BRANCH,
      sha,
    }),
  });
  if (!res.ok) throw new Error(`GitHub-Schreibfehler ${res.status}: ${await res.text()}`);
}

export async function ladeThemen(): Promise<{ themen: Thema[]; sha?: string }> {
  const datei = await leseDatei(THEMEN_PFAD);
  if (!datei) return { themen: [] };
  return { themen: JSON.parse(datei.inhalt) as Thema[], sha: datei.sha };
}

export async function speichereThemen(themen: Thema[], nachricht: string, sha?: string) {
  await schreibeDatei(THEMEN_PFAD, JSON.stringify(themen, null, 2) + "\n", nachricht, sha);
}

/** Liefert die Datums-Namen aller Berichte, neueste zuerst. */
export async function listeBerichte(): Promise<string[]> {
  let namen: string[] = [];
  if (LOKAL) {
    try {
      namen = await fs.readdir(lokal(BERICHTE_ORDNER));
    } catch {
      return [];
    }
  } else {
    const res = await gh(`contents/${BERICHTE_ORDNER}?ref=${BRANCH}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`GitHub-Lesefehler ${res.status} für Berichte`);
    namen = ((await res.json()) as { name: string }[]).map((e) => e.name);
  }
  return namen
    .filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))
    .map((n) => n.replace(/\.json$/, ""))
    .sort()
    .reverse();
}

export async function ladeBericht(datum: string): Promise<Bericht | null> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return null;
  const datei = await leseDatei(`${BERICHTE_ORDNER}/${datum}.json`);
  return datei ? (JSON.parse(datei.inhalt) as Bericht) : null;
}
