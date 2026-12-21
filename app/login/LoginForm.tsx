"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ weiter }: { weiter: string }) {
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
