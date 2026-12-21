import Link from "next/link";
import { notFound } from "next/navigation";
import { MULTI_USER } from "@/lib/modus";
import { aktuellerNutzer, MODELLE } from "@/lib/nutzer";
import { keyEntfernen, kontoLoeschen, modellWaehlen } from "./actions";
import { JetztSuchen, KeyFormular } from "./Formulare";

export const dynamic = "force-dynamic";
// "Jetzt Trends suchen" kann ein paar Minuten dauern.
export const maxDuration = 300;

export default async function ProfilSeite() {
  if (!MULTI_USER) notFound();
  const n = await aktuellerNutzer();

  return (
    <main>
      <Link href="/">← Zurück</Link>
      <h1 style={{ marginTop: 12 }}>Dein Profil</h1>
      <p className="untertitel">{n.email}</p>

      <div className="spalten">
        <section className="karte">
          <h2>Claude-API-Key</h2>
          <p className="klein">
            Die Trend-Suche läuft über deinen eigenen Key, die Kosten laufen also über dein Konto in der{" "}
            <a href="https://platform.claude.com/" target="_blank" rel="noopener noreferrer">
              Claude Console
            </a>
            . Dort legst du unter „API Keys“ einen Key an. Ein Claude-Abo (Pro/Max) funktioniert hier nicht.
          </p>
          <p>
            Status:{" "}
            {n.api_key_vorschau ? (
              <strong>hinterlegt ({n.api_key_vorschau})</strong>
            ) : (
              <strong>kein Key hinterlegt</strong>
            )}
          </p>
          <KeyFormular />
          {n.api_key_vorschau && (
            <form action={keyEntfernen} style={{ marginTop: 10 }}>
              <button className="leise gefahr">Key entfernen</button>
            </form>
          )}
          <p className="klein">Der Key wird verschlüsselt gespeichert und nie wieder angezeigt.</p>
        </section>

        <section className="karte">
          <h2>Modell</h2>
          <form action={modellWaehlen} className="formular">
            <select name="modell" defaultValue={n.modell}>
              {Object.entries(MODELLE).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <button className="leise">Modell speichern</button>
          </form>
          <p className="klein">
            Grobe Kosten pro Thema und Woche: Websuche ca. 0,05–0,10 $ plus Text. Mit Opus 5.5 insgesamt etwa
            0,20–0,60 $, mit Haiku 5.5 deutlich weniger. Den genauen Verbrauch siehst du in der Claude Console.
          </p>

          <h2 style={{ marginTop: 20 }}>Testlauf</h2>
          <p className="klein">Startet die Suche sofort, statt bis Montag zu warten.</p>
          <JetztSuchen />
        </section>
      </div>

      <section className="karte">
        <h2>Konto löschen</h2>
        <p className="klein">Löscht dein Konto, deinen Key, deine Themen und Berichte endgültig.</p>
        <form action={kontoLoeschen} className="formular">
          <label className="check">
            <input type="checkbox" name="sicher" value="ja" required /> Ja, ich will mein Konto endgültig löschen.
          </label>
          <button className="leise gefahr">Konto löschen</button>
        </form>
      </section>
    </main>
  );
}
