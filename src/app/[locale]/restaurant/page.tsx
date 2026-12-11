import type { Metadata } from "next";
import Image from "@/components/site/static-image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { siteContentImageSizes } from "@/lib/site-layout";
import { publicPageMetadata } from "@/lib/seo";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("restaurant", locale);
}

export default async function RestaurantPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([
    getTranslations("RestaurantPage"),
    getTranslations("Navigation"),
  ]);

  return <SiteShell contentId="restaurant-content">
    <SiteFrame>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
      </header>
      <div className={styles.heroPhoto}>
        <div className={styles.heroPhotoFrame}>
          <Image src="/assets/images/dortnal_food_07.avif" alt={t("heroAlt")} fill
            sizes={siteContentImageSizes} preload />
        </div>
      </div>
      <section className={styles.story} aria-labelledby="restaurant-quote">
        <h2 id="restaurant-quote" className={styles.quote}>{t("quote")}</h2>
        <div className={styles.copy}>
          <p>{t("intro")}</p>
          <p>{t("kitchen")}</p>
          <p>{t("welcome")}</p>
          <div className={styles.actions}>
            <Link href="/menu">{nav("menu")} <ArrowUpRight size={20} aria-hidden="true" /></Link>
            <Link href="/reservations">{nav("reservation")} <ArrowUpRight size={20} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
