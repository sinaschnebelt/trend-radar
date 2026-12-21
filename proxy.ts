import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, tokenFuer } from "@/lib/auth";

/** Läuft vor jeder Anfrage: ohne gültiges Login-Cookie geht es zur Login-Seite. */
export async function proxy(request: NextRequest) {
  const passwort = process.env.SITE_PASSWORD;
  if (!passwort) {
    return new NextResponse("SITE_PASSWORD ist nicht gesetzt.", { status: 500 });
  }
  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookie && cookie === (await tokenFuer(passwort))) {
    return NextResponse.next();
  }
  const url = new URL("/login", request.url);
  url.searchParams.set("weiter", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Alles schützen außer Login-Seite und Next.js-Interna
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
