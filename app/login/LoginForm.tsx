"use client";

import Link from "next/link";
import { useActionState } from "react";
import { kontoLogin, login } from "./actions";

export function LoginForm({ weiter, multi }: { weiter: string; multi: boolean }) {
  return multi ? <KontoLogin weiter={weiter} /> : <PasswortLogin weiter={weiter} />;
}

function PasswortLogin({ weiter }: { weiter: string }) {
  const [fehler, aktion, laeuft] = useActionState(login, null);
  return (
    <form action={aktion} className="karte login">
      <h1>Trend-Radar</h1>
      <input type="hidden" name="weiter" value={weiter} />
      <label>
        Passwort
        <input type="password" name="passwort" autoFocus required />
      </label>
      {fehler && <p className="fehler">{fehler}</p>}
      <button disabled={laeuft}>{laeuft ? "Prüfe…" : "Anmelden"}</button>
    </form>
  );
}

function KontoLogin({ weiter }: { weiter: string }) {
  const [zustand, aktion, laeuft] = useActionState(kontoLogin, null);
  const fehler = zustand?.fehler;
  return (
    <form action={aktion} className="karte login">
      <h1>Trend-Radar</h1>
      <input type="hidden" name="weiter" value={weiter} />
      <label>
        E-Mail
        <input type="email" name="email" autoComplete="email" defaultValue={zustand?.email} autoFocus required />
      </label>
      <label>
        Passwort
        <input type="password" name="passwort" autoComplete="current-password" required />
      </label>
      {fehler && <p className="fehler">{fehler}</p>}
      <button disabled={laeuft}>{laeuft ? "Prüfe…" : "Anmelden"}</button>
      <p className="klein">
        Noch kein Konto? <Link href="/registrieren">Mit Einladungscode registrieren</Link>
      </p>
    </form>
  );
}
