import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { JsonLd } from "@/components/site/json-ld";
import { siteContentImageSizes } from "@/lib/site-layout";
import { publicPageMetadata, siteUrl } from "@/lib/seo";
import { breadcrumbData } from "@/lib/structured-data";
import { BeforeAfter } from "./before-after";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("story", locale);
}

export default async function StoryPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations("StoryPage"), getTranslations("Navigation")]);

  return <SiteShell contentId="story-content">
    <JsonLd value={breadcrumbData([
      { name: nav("home"), url: siteUrl("/", locale) },
      { name: nav("story"), url: siteUrl("/our-story", locale) },
    ])} />
    <SiteFrame>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
        <p>{t("tagline")}</p>
      </header>
      <figure className={styles.heroPhoto}>
        <Image
          src="/assets/images/dortnal_venue_12.jpg"
          alt={t("heroPhotoAlt")}
          fill
          preload
          sizes={siteContentImageSizes}
        />
      </figure>
      <section className={styles.story} aria-labelledby="story-heading">
        <h2 id="story-heading">{t("heading")}</h2>
        <div className={styles.storyLayout}>
          <BeforeAfter />
          <div className={styles.copy}>
            <p className={styles.lead}>{t("question")}</p>
            <p>{t("origins")}</p>
            <p>{t("hosts")}</p>
            <p>{t("values")}</p>
          </div>
        </div>
      </section>
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
