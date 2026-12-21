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

## Mehrbenutzer-Modus (Feature-Toggle)

Mit `MULTI_USER=true` können sich andere Leute ein eigenes Konto anlegen. Jede Person trägt im Profil
ihren **eigenen Claude-API-Key** aus der [Claude Console](https://platform.claude.com/) ein und bezahlt
ihre Nutzung selbst. Ein Login mit dem Claude-Konto oder Claude-Abo ist für fremde Webseiten nicht erlaubt.

Ist der Schalter aus (Standard), läuft alles wie oben beschrieben: ein Passwort, Daten im Repo,
wöchentliche Claude-Aufgabe.

| | Einzelmodus | Mehrbenutzer-Modus |
|---|---|---|
| Login | `SITE_PASSWORD` | E-Mail + Passwort, Registrierung mit `INVITE_CODE` |
| Daten | GitHub-Repo (`data/`) | Postgres (Neon) |
| Wochenlauf | geplante Claude-Aufgabe + `AGENT.md` | Vercel Cron → `/api/cron` → Claude API mit Websuche |
| Kosten | dein Claude-Abo | jede Person über ihren API-Key |

Bausteine: `lib/modus.ts` (Schalter), `lib/daten.ts` (Daten für beide Modi), `lib/agent.ts`
(Recherche über die Claude API mit Websuche, danach Umwandlung ins Berichtsformat),
`lib/krypto.ts` (Passwort-Hashes, verschlüsselte API-Keys), `app/profil` (Key, Modell, Testlauf).

### Einschalten in Vercel

1. Projekt → **Storage** → **Neon** (Postgres) → *Create* und mit dem Projekt verbinden. Das setzt `DATABASE_URL`.
2. Unter Settings → Environment Variables eintragen:
   - `MULTI_USER` = `true`
   - `SESSION_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET` = je ein langer Zufallswert
     (z. B. auf [1password.com/password-generator](https://1password.com/password-generator), 40+ Zeichen)
   - `INVITE_CODE` = ein Code, den du an Leute weitergibst, die mitmachen dürfen
3. Neu deployen. Tabellen legt die App selbst an.

Wichtig: `ENCRYPTION_KEY` nicht mehr ändern, sonst sind gespeicherte API-Keys unbrauchbar.
Der kostenlose Vercel-Plan ist nur für nicht-kommerzielle Nutzung gedacht. Cron-Jobs laufen dort
höchstens einmal täglich und nicht minutengenau, für einen Wochenlauf reicht das.

### Lokal testen

Mit einem lokalen Postgres (`DATABASE_URL=postgres://…@localhost…`) nutzt die App automatisch das Paket `pg`.
