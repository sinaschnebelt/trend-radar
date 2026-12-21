"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrieren } from "../login/actions";

export function RegistrierenForm() {
  const [zustand, aktion, laeuft] = useActionState(registrieren, null);
  const fehler = zustand?.fehler;
  return (
    <form action={aktion} className="karte login">
      <h1>Konto anlegen</h1>
      <label>
        E-Mail
        <input type="email" name="email" autoComplete="email" defaultValue={zustand?.email} autoFocus required />
      </label>
      <label>
        Passwort (mind. 10 Zeichen)
        <input type="password" name="passwort" autoComplete="new-password" minLength={10} required />
      </label>
      <label>
        Einladungscode
        <input name="code" required />
      </label>
      {fehler && <p className="fehler">{fehler}</p>}
      <button disabled={laeuft}>{laeuft ? "Lege an…" : "Registrieren"}</button>
      <p className="klein">
        Schon ein Konto? <Link href="/login">Anmelden</Link>
      </p>
    </form>
  );
}
