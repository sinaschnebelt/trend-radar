import { PLATTFORM_NAMEN, type Bericht, type Plattform } from "@/lib/types";

const datumDE = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

const sicher = (url: string) => /^https?:\/\//.test(url);

export function BerichtAnsicht({ bericht }: { bericht: Bericht }) {
  return (
    <article className="bericht">
      <h2>Bericht vom {datumDE(bericht.datum)}</h2>
      {bericht.zusammenfassung && <p className="zusammenfassung">{bericht.zusammenfassung}</p>}
      {bericht.themen.map((t) => (
        <section key={t.themaId} className="thema-block">
          <h3>{t.thema}</h3>
          {(Object.keys(t.trends) as Plattform[]).map((p) => (
            <div key={p}>
              <h4 className={`plattform ${p}`}>{PLATTFORM_NAMEN[p]}</h4>
              <div className="trend-raster">
                {(t.trends[p] ?? []).map((tr, i) => (
                  <div key={i} className="karte trend">
                    <strong>{tr.name}</strong>
                    <p>{tr.beschreibung}</p>
                    {tr.hashtags.length > 0 && (
                      <p className="tags">{tr.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}</p>
                    )}
                    {tr.sound && <p className="klein">🎵 {tr.sound}</p>}
                    <p className="idee">💡 {tr.videoIdee}</p>
                    <p className="klein">
                      {[...tr.beispielLinks, ...tr.quellen].filter(sicher).map((l, j) => (
                        <a key={j} href={l} target="_blank" rel="noopener noreferrer">
                          {j < tr.beispielLinks.length ? `Beispiel ${j + 1}` : `Quelle ${j - tr.beispielLinks.length + 1}`}
                        </a>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}

export { datumDE };
