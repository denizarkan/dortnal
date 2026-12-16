import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { JsonLd } from "@/components/site/json-ld";
import { routing } from "@/i18n/routing";
import { siteContact } from "@/lib/site-contact";
import { publicPageMetadata, siteUrl } from "@/lib/seo";
import { breadcrumbData } from "@/lib/structured-data";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("reservations", locale);
}

export default async function ReservationsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [nav, t, footer] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("ReservationsPage"),
    getTranslations("Footer"),
  ]);
  const clock = new Intl.DateTimeFormat(locale, {
    hour: locale === "en" ? "numeric" : "2-digit",
    minute: "2-digit",
    hourCycle: locale === "en" ? "h12" : "h23",
    timeZone: "UTC",
  });
  const displayTime = (time: string) => clock.format(new Date(`2000-01-01T${time}:00Z`));
  const renderSchedule = (schedule: typeof siteContact.openingHours | typeof siteContact.dinnerHours) => (
    <dl className={styles.hoursList}>
      {schedule.map(({ day, opens, closes }) => (
        <div key={day}>
          <dt>{footer(`weekdays.${day}`)}</dt>
          <dd>{opens && closes ? <>
            <time dateTime={opens}>{displayTime(opens)}</time>–<time dateTime={closes}>{displayTime(closes)}</time>
          </> : footer("closed")}</dd>
        </div>
      ))}
    </dl>
  );

  return <SiteShell contentId="reservations-content">
    <JsonLd value={breadcrumbData([
      { name: nav("home"), url: siteUrl("/", locale) },
      { name: nav("reservation"), url: siteUrl("/reservations", locale) },
    ])} />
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
        <address className={styles.address}>
          <span>{siteContact.address.street}, {siteContact.address.locality}</span>
          <a href={siteContact.map} target="_blank" rel="noopener noreferrer">
            {footer("directions")} <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </address>
        <div className={styles.hoursGrid}>
          <section aria-labelledby="reservations-opening-hours">
            <h2 id="reservations-opening-hours">{footer("openingHours")}</h2>
            {renderSchedule(siteContact.openingHours)}
          </section>
          <section aria-labelledby="reservations-dinner-hours">
            <h2 id="reservations-dinner-hours">{footer("dinnerHours")}</h2>
            {renderSchedule(siteContact.dinnerHours)}
          </section>
        </div>
      </section>
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
