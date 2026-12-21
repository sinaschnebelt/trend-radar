import { notFound } from "next/navigation";
import { MULTI_USER } from "@/lib/modus";
import { RegistrierenForm } from "./RegistrierenForm";

export const dynamic = "force-dynamic";

export default function RegistrierenSeite() {
  if (!MULTI_USER) notFound();
  return (
    <main className="zentriert">
      <RegistrierenForm />
    </main>
  );
}
