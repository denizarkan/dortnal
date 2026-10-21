import type { ReactNode } from "react";
import { Barlow_Condensed, Cormorant, Google_Sans } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";

const displayFont = Cormorant({ subsets: ["latin", "latin-ext"], weight: "variable", style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const ticketFont = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--font-ticket", display: "swap", preload: false });
const bodyFont = Google_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
  // Next.js has no automatic fallback metrics for Google Sans yet.
  adjustFontFallback: false,
  fallback: ["Arial", "sans-serif"],
});

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={displayFont.variable + " " + bodyFont.variable + " " + ticketFont.variable} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
