"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, tokenFuer } from "@/lib/auth";
import { passwortHash, passwortPruefen } from "@/lib/krypto";
import { nutzerAnlegen, nutzerPerEmail } from "@/lib/nutzer";
import { sessionWert, SESSION_COOKIE } from "@/lib/session";

const COOKIE_OPTIONEN = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30, // 30 Tage
};

const sichererPfad = (weiter: string) => (weiter.startsWith("/") && !weiter.startsWith("//") ? weiter : "/");

/** Einzelmodus: ein gemeinsames Passwort */
export async function login(_: string | null, formData: FormData): Promise<string | null> {
  const eingabe = String(formData.get("passwort") ?? "");
  const weiter = String(formData.get("weiter") ?? "/");
  const passwort = process.env.SITE_PASSWORD;
  if (!passwort || eingabe !== passwort) return "Falsches Passwort.";
  (await cookies()).set(AUTH_COOKIE, await tokenFuer(passwort), COOKIE_OPTIONEN);
  redirect(sichererPfad(weiter));
}

/** Mehrbenutzer-Modus: E-Mail + Passwort */
export type Zustand = { fehler: string; email: string } | null;

export async function kontoLogin(_: Zustand, formData: FormData): Promise<Zustand> {
  const email = String(formData.get("email") ?? "").trim();
  const passwort = String(formData.get("passwort") ?? "");
  const weiter = String(formData.get("weiter") ?? "/");
  const n = await nutzerPerEmail(email);
  if (!n || !(await passwortPruefen(passwort, n.passwort_hash))) return { fehler: "E-Mail oder Passwort stimmt nicht.", email };
  (await cookies()).set(SESSION_COOKIE, await sessionWert(n.id), COOKIE_OPTIONEN);
  redirect(sichererPfad(weiter));
}

export async function registrieren(_: Zustand, formData: FormData): Promise<Zustand> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const passwort = String(formData.get("passwort") ?? "");
  const code = String(formData.get("code") ?? "").trim();
  const erwartet = process.env.INVITE_CODE?.trim();
  if (!erwartet) return { fehler: "Registrierung ist gerade geschlossen.", email };
  if (code !== erwartet) return { fehler: "Der Einladungscode stimmt nicht.", email };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { fehler: "Bitte gib eine gültige E-Mail-Adresse ein.", email };
  if (passwort.length < 10) return { fehler: "Das Passwort braucht mindestens 10 Zeichen.", email };
  if (await nutzerPerEmail(email)) return { fehler: "Für diese E-Mail gibt es schon ein Konto.", email };
  const id = await nutzerAnlegen(email, await passwortHash(passwort));
  (await cookies()).set(SESSION_COOKIE, await sessionWert(id), COOKIE_OPTIONEN);
  redirect("/profil");
}

export async function logout() {
  const c = await cookies();
  c.delete(AUTH_COOKIE);
  c.delete(SESSION_COOKIE);
  redirect("/login");
}
