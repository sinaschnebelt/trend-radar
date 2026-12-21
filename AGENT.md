# Wöchentlicher Trend-Agent

Diese Datei ist die Arbeitsanweisung für den Claude-Agenten, der jeden Montag läuft.
Die geplante Aufgabe sagt ihm nur: „Lies AGENT.md im Repo trend-radar und führe sie aus.“
So kannst du das Verhalten des Agenten ändern, indem du einfach diese Datei bearbeitest.

## Ablauf

1. Lies `data/topics.json`. Nimm nur Themen mit `"aktiv": true` und `startdatum` <= heute.
   Gibt es keine, beende den Lauf ohne Commit.
2. Recherchiere für jedes Thema und jede Plattform in `plattformen` per **Websuche**
   (keine bezahlten Dienste, keine Scraper) die Trends der **letzten 7 Tage**:
   - Suche auf Deutsch und Englisch, z. B. „TikTok Trends diese Woche <Thema>“,
     „YouTube Shorts trending <topic> <Monat Jahr>“, „TikTok Creative Center trending hashtags <Land>“,
     „virale Sounds TikTok <Monat Jahr>“.
   - Bevorzuge aktuelle Quellen (Datum prüfen!): Trend-Newsletter, Social-Media-Blogs,
     Nachrichtenseiten, öffentliche Seiten von TikTok/YouTube.
   - Berücksichtige `land`, `sprache` und `notiz` des Themas.
3. Wähle pro Thema und Plattform **bis zu 5 Trends**, die wirklich aktuell und belegt sind.
   Lieber weniger als erfunden. Jeder Trend braucht mindestens eine Quelle (URL).
4. Schreibe den Bericht als `data/reports/<heutiges Datum YYYY-MM-DD>.json` im Format unten.
5. Prüfe, dass die Datei gültiges JSON ist (`node -e "JSON.parse(require('fs').readFileSync('<datei>','utf8'))"`).
6. Committe nur diese eine Datei direkt auf `main` mit der Nachricht
   `Trendbericht <Datum>` und pushe. Vercel aktualisiert die Webseite danach automatisch.
7. Gib am Ende eine kurze Zusammenfassung (3–5 Sätze, Deutsch) der wichtigsten Trends aus.

## Format des Berichts

```json
{
  "datum": "2026-12-21",
  "zusammenfassung": "2–3 Sätze: Was ist diese Woche über alle Themen hinweg los?",
  "themen": [
    {
      "themaId": "id aus topics.json",
      "thema": "Name des Themas",
      "trends": {
        "tiktok": [
          {
            "name": "Kurzer Name des Trends",
            "beschreibung": "Was passiert in den Videos? 1–3 Sätze.",
            "hashtags": ["#beispiel"],
            "sound": "Name des Sounds, falls es ein Sound-Trend ist (sonst weglassen)",
            "beispielLinks": ["https://… (Beispielvideo, nur wenn gefunden)"],
            "quellen": ["https://… (Artikel/Seite, wo der Trend belegt ist)"],
            "videoIdee": "Konkrete Idee, wie Sina den Trend für dieses Thema nutzen kann."
          }
        ],
        "youtube": []
      }
    }
  ]
}
```

Nur die Plattformen eintragen, die beim Thema ausgewählt sind. Alle Texte auf Deutsch.
