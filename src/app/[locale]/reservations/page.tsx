import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { routing } from "@/i18n/routing";
import { siteContact } from "@/lib/site-contact";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [nav, t] = await Promise.all([
    getTranslations({ locale, namespace: "Navigation" }),
    getTranslations({ locale, namespace: "ReservationsPage" }),
  ]);
  return { title: `${nav("reservation")} | Dörtnal`, description: t("intro") };
}

export default async function ReservationsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [nav, t] = await Promise.all([getTranslations("Navigation"), getTranslations("ReservationsPage")]);

  return <SiteShell contentId="reservations-content">
    <SiteFrame>
      <section className={styles.reservations} aria-labelledby="reservations-heading">
        <h1 id="reservations-heading">{nav("reservation")}</h1>
        <p>{t("intro")}</p>
        <div className={styles.contacts}>
          <a className={styles.phone} href={siteContact.telephone}>{siteContact.phone}</a>
          <a className={styles.whatsapp} href={siteContact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t("whatsapp")}>
            <Image src="/assets/logos/whatsapp.svg" width={100} height={100} alt="" unoptimized />
          </a>
        </div>
      </section>
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
