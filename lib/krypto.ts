import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

/** Passwörter: scrypt mit Salz, gespeichert als "salz:hash" (hex). */
export async function passwortHash(passwort: string): Promise<string> {
  const salz = randomBytes(16);
  const hash = await scryptAsync(passwort, salz, 64);
  return `${salz.toString("hex")}:${hash.toString("hex")}`;
}

export async function passwortPruefen(passwort: string, gespeichert: string): Promise<boolean> {
  const [salzHex, hashHex] = gespeichert.split(":");
  if (!salzHex || !hashHex) return false;
  const hash = await scryptAsync(passwort, Buffer.from(salzHex, "hex"), 64);
  const erwartet = Buffer.from(hashHex, "hex");
  return erwartet.length === hash.length && timingSafeEqual(erwartet, hash);
}

/** API-Keys: AES-256-GCM, Schlüssel aus ENCRYPTION_KEY. Ohne diesen Schlüssel sind die Keys in der DB wertlos. */
function schluessel(): Buffer {
  const geheimnis = process.env.ENCRYPTION_KEY;
  if (!geheimnis) throw new Error("ENCRYPTION_KEY ist nicht gesetzt.");
  return createHash("sha256").update(geheimnis).digest();
}

export function verschluesseln(klartext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", schluessel(), iv);
  const daten = Buffer.concat([cipher.update(klartext, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), daten].map((b) => b.toString("base64")).join(".");
}

export function entschluesseln(geheim: string): string {
  const [iv, tag, daten] = geheim.split(".").map((t) => Buffer.from(t, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", schluessel(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(daten), decipher.final()]).toString("utf8");
}

/** Zeigt nur Anfang und Ende eines Keys, z. B. "sk-ant-…a1B2". */
export function keyVorschau(key: string): string {
  return key.length > 12 ? `${key.slice(0, 7)}…${key.slice(-4)}` : "…";
}
