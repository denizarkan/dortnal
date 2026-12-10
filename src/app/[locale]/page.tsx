import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Homepage } from "@/components/site/homepage";
import { JsonLd } from "@/components/site/json-ld";
import { publicPageMetadata } from "@/lib/seo";
import { homeData } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("home", locale);
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Seo");
  return <>
    <JsonLd value={homeData(locale, t("home.description"))} />
    <Homepage locale={locale} />
  </>;
}
