import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trend-Radar",
  description: "Wöchentlicher TikTok- und YouTube-Shorts-Trend-Check",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
