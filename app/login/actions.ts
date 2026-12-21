"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, tokenFuer } from "@/lib/auth";

export async function login(_: string | null, formData: FormData): Promise<string | null> {
  const eingabe = String(formData.get("passwort") ?? "");
  const weiter = String(formData.get("weiter") ?? "/");
  const passwort = process.env.SITE_PASSWORD;
  if (!passwort || eingabe !== passwort) return "Falsches Passwort.";

  (await cookies()).set(AUTH_COOKIE, await tokenFuer(passwort), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 Tage
  });
  redirect(weiter.startsWith("/") && !weiter.startsWith("//") ? weiter : "/");
}

export async function logout() {
  (await cookies()).delete(AUTH_COOKIE);
  redirect("/login");
}
