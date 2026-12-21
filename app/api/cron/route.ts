import { NextResponse, type NextRequest } from "next/server";
import { laufFuer } from "@/lib/lauf";
import { MULTI_USER } from "@/lib/modus";
import { nutzerMitKey } from "@/lib/nutzer";

// Vercel ruft diese Route laut vercel.json jeden Montag auf. Alle Läufe starten parallel.
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  if (!MULTI_USER) return NextResponse.json({ status: "Einzelmodus, nichts zu tun" });
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Nicht erlaubt", { status: 401 });
  }
  const nutzer = await nutzerMitKey();
  const ergebnisse = await Promise.allSettled(nutzer.map((n) => laufFuer(n)));
  const zusammenfassung = ergebnisse.map((e, i) => ({
    nutzer: nutzer[i].id,
    ergebnis: e.status === "fulfilled" ? e.value : `fehler: ${String(e.reason).slice(0, 200)}`,
  }));
  console.log("Wochenlauf", JSON.stringify(zusammenfassung));
  return NextResponse.json({ laeufe: zusammenfassung.length });
}
