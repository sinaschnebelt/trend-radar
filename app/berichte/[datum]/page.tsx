import Link from "next/link";
import { notFound } from "next/navigation";
import { ladeBericht } from "@/lib/daten";
import { MULTI_USER } from "@/lib/modus";
import { aktuellerNutzer } from "@/lib/nutzer";
import { BerichtAnsicht } from "../../BerichtAnsicht";

export const dynamic = "force-dynamic";

export default async function BerichtSeite({ params }: { params: Promise<{ datum: string }> }) {
  const { datum } = await params;
  const id = MULTI_USER ? (await aktuellerNutzer()).id : undefined;
  const bericht = await ladeBericht(datum, id);
  if (!bericht) notFound();
  return (
    <main>
      <Link href="/">← Zurück</Link>
      <BerichtAnsicht bericht={bericht} />
    </main>
  );
}
