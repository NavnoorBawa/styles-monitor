import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Global Equity Style Classification Engine | Institutional Dashboard",
  description: "Cross-sectional style classification platform for global equities (USA, Germany, India, Europe, Japan/Nikkei) using dynamic factor scoring and customizable thresholds.",
  keywords: ["equity classification", "factor style", "percentile ranking", "institutional dashboard", "quantitative finance"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0B1320] text-[#E6EDF3] selection:bg-[#1E293B] selection:text-[#F0F5FA]">
        {children}
      </body>
    </html>
  );
}
