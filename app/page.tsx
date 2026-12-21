import Link from "next/link";
import { ladeBericht, ladeThemen, listeBerichte } from "@/lib/daten";
import { MULTI_USER } from "@/lib/modus";
import { aktuellerNutzer } from "@/lib/nutzer";
import { SpeicherFehler } from "@/lib/store";
import { PLATTFORM_NAMEN } from "@/lib/types";
import { themaAnlegen, themaLoeschen, themaUmschalten } from "./actions";
import { logout } from "./login/actions";
import { BerichtAnsicht, datumDE } from "./BerichtAnsicht";

export const dynamic = "force-dynamic";

/** Datum des nächsten Montags (deutsche Zeit); montags vor 7 Uhr ist es noch der heutige Tag. */
function naechsterMontag(): string {
  const jetzt = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const tag = jetzt.getDay(); // 0 = Sonntag, 1 = Montag
  let tage = (8 - tag) % 7;
  if (tage === 0 && jetzt.getHours() >= 7) tage = 7;
  const ziel = new Date(jetzt);
  ziel.setDate(jetzt.getDate() + tage);
  return ziel.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
}

export default async function Startseite() {
  const nutzer = MULTI_USER ? await aktuellerNutzer() : null;
  const id = nutzer?.id;
  let daten;
  try {
    const [themen, berichte] = await Promise.all([ladeThemen(id), listeBerichte(id)]);
    const neuester = berichte[0] ? await ladeBericht(berichte[0], id) : null;
    daten = { themen, berichte, neuester };
  } catch (e) {
    if (!(e instanceof SpeicherFehler)) throw e;
    return (
      <main>
        <h1>📡 Trend-Radar</h1>
        <div className="karte">
          <h2>Verbindung zu GitHub klappt nicht</h2>
          <p className="fehler">{e.message}</p>
          <p className="klein">
            Prüfe in Vercel unter Settings → Environment Variables die Werte GITHUB_TOKEN und GITHUB_REPO und
            deploye danach neu.
          </p>
        </div>
      </main>
    );
  }
  const { themen, berichte, neuester } = daten;
  const heute = new Date().toISOString().slice(0, 10);

  return (
    <main>
      <header className="kopf">
        <h1>📡 Trend-Radar</h1>
        <div className="knoepfe">
          {nutzer && (
            <Link href="/profil" className="profil-link">
              {nutzer.email}
            </Link>
          )}
          <form action={logout}>
            <button className="leise">Abmelden</button>
          </form>
        </div>
      </header>
      <p className="untertitel">
        Ein Claude-Agent sucht nach aktuellen TikTok- und YouTube-Shorts-Trends zu deinen Themen.
      </p>
      {nutzer && !nutzer.api_key_vorschau && (
        <div className="hinweis warnung">
          🔑 Du hast noch keinen Claude-API-Key hinterlegt. Ohne Key gibt es keine Berichte.{" "}
          <Link href="/profil">Jetzt im Profil eintragen</Link>
        </div>
      )}
      <div className="hinweis">
        📅 <strong>Jeden Montag gegen 7 Uhr</strong> gibt es hier einen neuen Trend-Bericht. Der nächste kommt am{" "}
        <strong>{naechsterMontag()}</strong>.
      </div>

      <div className="spalten">
        <section className="karte">
          <h2>Neues Thema</h2>
          <form action={themaAnlegen} className="formular">
            <label>
              Themengebiet *
              <input name="thema" required placeholder="z. B. Kochen, Fitness, KI-Tools" />
            </label>
            <div className="zeile">
              <label>
                Land
                <input name="land" defaultValue="Deutschland" />
              </label>
              <label>
                Sprache
                <input name="sprache" defaultValue="Deutsch" />
              </label>
            </div>
            <fieldset>
              <legend>Plattformen</legend>
              {Object.entries(PLATTFORM_NAMEN).map(([k, v]) => (
                <label key={k} className="check">
                  <input type="checkbox" name="plattformen" value={k} defaultChecked /> {v}
                </label>
              ))}
            </fieldset>
            <label>
              Prüfen ab
              <input type="date" name="startdatum" defaultValue={heute} />
            </label>
            <label>
              Notiz für den Agenten
              <textarea name="notiz" rows={2} placeholder="z. B. Zielgruppe 20–30, eher humorvoll" />
            </label>
            <button>Thema speichern</button>
            <p className="klein">Neue Themen sind ab dem nächsten Montags-Bericht dabei.</p>
          </form>
        </section>

        <section className="karte">
          <h2>Deine Themen ({themen.length})</h2>
          {themen.length === 0 && <p className="klein">Noch keine Themen. Leg links eins an.</p>}
          <ul className="themen">
            {themen.map((t) => (
              <li key={t.id} className={t.aktiv ? "" : "pausiert"}>
                <div>
                  <strong>{t.thema}</strong>
                  <span className="klein">
                    {" "}
                    · {t.land}, {t.sprache} · {t.plattformen.map((p) => PLATTFORM_NAMEN[p]).join(", ")} · ab{" "}
                    {datumDE(t.startdatum)}
                  </span>
                  {t.notiz && <p className="klein">{t.notiz}</p>}
                </div>
                <div className="knoepfe">
                  <form action={themaUmschalten.bind(null, t.id)}>
                    <button className="leise">{t.aktiv ? "Pausieren" : "Aktivieren"}</button>
                  </form>
                  <form action={themaLoeschen.bind(null, t.id)}>
                    <button className="leise gefahr">Löschen</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {neuester ? (
        <BerichtAnsicht bericht={neuester} />
      ) : (
        <p className="karte klein">Noch kein Bericht. Der erste kommt am {naechsterMontag()}.</p>
      )}

      {berichte.length > 1 && (
        <section className="archiv">
          <h2>Ältere Berichte</h2>
          <ul>
            {berichte.slice(1).map((d) => (
              <li key={d}>
                <Link href={`/berichte/${d}`}>{datumDE(d)}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
