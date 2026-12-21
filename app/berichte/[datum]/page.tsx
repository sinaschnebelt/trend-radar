import Link from "next/link";
import { notFound } from "next/navigation";
import { ladeBericht } from "@/lib/store";
import { BerichtAnsicht } from "../../BerichtAnsicht";

export const dynamic = "force-dynamic";

export default async function BerichtSeite({ params }: { params: Promise<{ datum: string }> }) {
  const { datum } = await params;
  const bericht = await ladeBericht(datum);
  if (!bericht) notFound();
  return (
    <main>
      <Link href="/">← Zurück</Link>
      <BerichtAnsicht bericht={bericht} />
    </main>
  );
}
