import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEvents } from "@/components/site/upcoming-events";
import { Courtyard } from "@/components/site/courtyard";
import { JsonLd } from "@/components/site/json-ld";
import { publicPageMetadata, siteUrl } from "@/lib/seo";
import { breadcrumbData } from "@/lib/structured-data";
import styles from "./page.module.css";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("events", locale);
}
export default async function EventsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, navigation] = await Promise.all([getTranslations("Events"), getTranslations("Navigation")]);
  return <SiteShell contentId="events-content">
    <JsonLd value={breadcrumbData([
      { name: navigation("home"), url: siteUrl("/", locale) },
      { name: navigation("events"), url: siteUrl("/events", locale) },
    ])} />
    <SiteFrame>
      <header className={styles.heading}>
        <h1>{navigation("events")}</h1>
        <p>{t("intro")}</p>
      </header>
      <UpcomingEvents locale={locale} />
    </SiteFrame>
    <Courtyard />
  </SiteShell>;
}
