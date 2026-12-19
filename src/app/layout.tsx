import type { Metadata } from "next";
import {
  Golos_Text,
  IBM_Plex_Mono,
  Manrope,
  PT_Sans,
  PT_Serif,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const ptSans = PT_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const ptSerif = PT_Serif({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  variable: "--font-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const golosText = Golos_Text({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-golos",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SiteCraft Studio: конструктор сайтов и мини-CMS",
  description:
    "Визуальный редактор страниц с адаптивными стилями, мини-CMS на RU/UZ, импортом блоков из Chrome и экспортом в автономный ZIP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVars = [
    plusJakartaSans.variable,
    ptSans.variable,
    ibmPlexMono.variable,
    ptSerif.variable,
    manrope.variable,
    golosText.variable,
  ].join(" ");

  return (
    <html lang="ru" className={fontVars}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
