# 📡 Trend-Radar

Eine kleine, passwortgeschützte Webseite: Du trägst Themen ein, und ein Claude-Agent sucht
jeden Montag per Websuche nach aktuellen **TikTok**- und **YouTube-Shorts**-Trends dazu.
Alles läuft kostenlos (Vercel Gratis-Plan + dein Claude-Abo).

## So hängt alles zusammen

```
 Du (Browser)                 GitHub-Repo (= Datenbank)            Claude-Agent (montags)
 ───────────                  ─────────────────────────            ──────────────────────
 Formular  ──speichert──▶  data/topics.json  ──liest──────────▶   Websuche nach Trends
 Webseite  ◀──zeigt─────   data/reports/2026-12-21.json  ◀──schreibt── Bericht (JSON)
```

- **Webseite** (`app/`): Next.js. `proxy.ts` prüft das Passwort vor jeder Seite.
- **Datenablage** (`lib/store.ts`): Liest/schreibt Dateien im Repo über die GitHub-API.
  Lokal ohne Token werden direkt die Dateien in `data/` benutzt.
- **Agent** (`AGENT.md`): Die Arbeitsanweisung für den wöchentlichen Lauf.

## Lokal starten

```bash
npm install
cp .env.example .env.local   # Passwort eintragen; GITHUB_TOKEN leer lassen = lokale Dateien
npm run dev                  # http://localhost:3000
```

## Online stellen mit Vercel (kostenlos)

1. **GitHub-Token anlegen**: github.com → Settings → Developer settings → Personal access tokens →
   *Fine-grained tokens* → *Generate new token*.
   - Repository access: *Only select repositories* → `trend-radar`
   - Permissions → Repository → **Contents: Read and write**
   - Token kopieren.
2. **Vercel**: [vercel.com/signup](https://vercel.com/signup) → mit GitHub anmelden (Hobby-Plan, kostenlos).
3. *Add New… → Project* → `trend-radar` importieren.
4. Vor dem Klick auf *Deploy* unter **Environment Variables** eintragen:
   - `SITE_PASSWORD` = dein Wunsch-Passwort
   - `GITHUB_TOKEN` = der Token aus Schritt 1
   - `GITHUB_REPO` = `sinaschnebelt/trend-radar`
5. *Deploy*. Danach bekommst du eine Adresse wie `trend-radar-xyz.vercel.app`.

Die Seite ist zwar im Internet erreichbar, aber ohne Passwort sieht man nur die Login-Maske,
und Suchmaschinen werden per `robots.txt` und `noindex` ausgesperrt.
