import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, tokenFuer } from "@/lib/auth";
import { MULTI_USER } from "@/lib/modus";
import { pruefeSession, SESSION_COOKIE } from "@/lib/session";

/** Läuft vor jeder Anfrage: ohne gültiges Login geht es zur Login-Seite. */
export async function proxy(request: NextRequest) {
  if (MULTI_USER) {
    if (!process.env.SESSION_SECRET) {
      return new NextResponse("SESSION_SECRET ist nicht gesetzt.", { status: 500 });
    }
    if (await pruefeSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  } else {
    const passwort = process.env.SITE_PASSWORD;
    if (!passwort) {
      return new NextResponse(
        "Einzelmodus aktiv (MULTI_USER ist hier nicht auf true gesetzt), aber SITE_PASSWORD fehlt. Prüfe die Environment Variables dieses Vercel-Projekts.",
        { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } },
      );
    }
    const cookie = request.cookies.get(AUTH_COOKIE)?.value;
    if (cookie && cookie === (await tokenFuer(passwort))) return NextResponse.next();
  }
  const url = new URL("/login", request.url);
  url.searchParams.set("weiter", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Alles schützen außer Login/Registrierung, Cron-Route (eigenes Geheimnis) und Next.js-Interna
  matcher: ["/((?!login|registrieren|api/cron|_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
