/**
 * Feature-Toggle: MULTI_USER=true schaltet Nutzerkonten ein.
 * Aus (Standard): eine Person, Passwort aus SITE_PASSWORD, Daten im GitHub-Repo.
 * An: Konten mit eigenem Claude-API-Key, Daten in einer Postgres-Datenbank.
 */
export const MULTI_USER = process.env.MULTI_USER?.trim().replace(/^["']|["']$/g, "").toLowerCase() === "true";
