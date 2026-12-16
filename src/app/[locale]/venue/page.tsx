import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { publicPageMetadata, siteUrl } from "@/lib/seo";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbData } from "@/lib/structured-data";
import styles from "./page.module.css";

const spaces = [
  { id: "corner", image: "dortnal_main_14.avif" },
  { id: "stage", image: "dortnal_venue_11.png" },
  { id: "terrace", image: "dortnal_main_01.jpg" },
  { id: "garden", image: "dortnal_main_06.png" },
  { id: "street", image: "dortnal_main_16.png" },
] as const;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("venue", locale);
}

export default async function VenuePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations("VenuePage"), getTranslations("Navigation")]);

  return <SiteShell contentId="venue-content">
    <JsonLd value={breadcrumbData([
      { name: nav("home"), url: siteUrl("/", locale) },
      { name: nav("venue"), url: siteUrl("/venue", locale) },
    ])} />
    <SiteFrame>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
        <p>{t("intro")}</p>
      </header>
      <div className={styles.spaces}>
        {spaces.map(({ id, image }, index) => {
          const titleId = `venue-space-${id}`;
          return <section key={id} className={styles.space} data-space={id} aria-labelledby={titleId}>
            <div className={styles.photo}>
              <Image
                src={`/assets/images/${image}`}
                alt={t(`spaces.${id}.imageAlt`)}
                fill
                preload={index === 0}
                sizes="(max-width: 719px) 90vw, (max-width: 1920px) 45vw, 830px"
              />
            </div>
            <div className={styles.copy}>
              <h2 id={titleId}>{t(`spaces.${id}.title`)}</h2>
              <p>{t(`spaces.${id}.description`)}</p>
            </div>
          </section>;
        })}
      </div>
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
