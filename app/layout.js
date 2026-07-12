import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import WorldMapBg from "@/components/WorldMapBg";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata = {
  title: "InsideTrack — AI Investment Research Agent",
  description:
    "AI-powered investment research platform. Analyze any public company's financials, news sentiment, risk profile, and get an INVEST or PASS recommendation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <WorldMapBg />
        <Header />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
