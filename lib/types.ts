export type Plattform = "tiktok" | "youtube";

export const PLATTFORM_NAMEN: Record<Plattform, string> = {
  tiktok: "TikTok",
  youtube: "YouTube Shorts",
};

/** Ein Thema, das jede Woche geprüft wird. Gespeichert in data/topics.json */
export interface Thema {
  id: string;
  thema: string;
  land: string;
  sprache: string;
  plattformen: Plattform[];
  startdatum: string; // YYYY-MM-DD: ab wann geprüft wird
  notiz: string;
  aktiv: boolean;
  erstellt: string; // ISO-Zeitstempel
}

/** Ein einzelner Trend, den der Agent gefunden hat */
export interface Trend {
  name: string;
  beschreibung: string;
  hashtags: string[];
  sound?: string;
  beispielLinks: string[];
  quellen: string[];
  videoIdee: string;
}

/** Wochenbericht, gespeichert als data/reports/YYYY-MM-DD.json */
export interface Bericht {
  datum: string;
  zusammenfassung: string;
  themen: {
    themaId: string;
    thema: string;
    trends: Partial<Record<Plattform, Trend[]>>;
  }[];
}
