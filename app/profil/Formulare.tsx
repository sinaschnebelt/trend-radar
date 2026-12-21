"use client";

import { useActionState } from "react";
import { jetztSuchen, keySpeichern, type Meldung } from "./actions";

function Hinweis({ m }: { m: Meldung }) {
  return m ? <p className={m.ok ? "erfolg" : "fehler"}>{m.text}</p> : null;
}

export function KeyFormular() {
  const [meldung, aktion, laeuft] = useActionState(keySpeichern, null);
  return (
    <form action={aktion} className="formular">
      <label>
        Neuer API-Key
        <input type="password" name="key" placeholder="sk-ant-…" autoComplete="off" required />
      </label>
      <Hinweis m={meldung} />
      <button disabled={laeuft}>{laeuft ? "Prüfe Key…" : "Key prüfen und speichern"}</button>
    </form>
  );
}

export function JetztSuchen() {
  const [meldung, aktion, laeuft] = useActionState(jetztSuchen, null);
  return (
    <form action={aktion} className="formular">
      <button disabled={laeuft}>{laeuft ? "Claude recherchiert… (1–4 Minuten)" : "Jetzt Trends suchen"}</button>
      <Hinweis m={meldung} />
    </form>
  );
}
