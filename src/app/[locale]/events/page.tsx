import type { Metadata } from "next";
import { randomInt } from "node:crypto";
import Image from "next/image";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site/site-header";
import { UpcomingEvents } from "@/components/site/upcoming-events";
import { EventsGallery } from "@/components/site/events-gallery";
import { eventsGalleryPhotos } from "@/components/site/events-gallery-photos";
import styles from "@/components/site/upcoming-events.module.css";
import eventsCover from "../../../../public/assets/images/dortnal_venue_12.jpg";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale: "tr", namespace: "Navigation" });
  return { title: `${t("events")} | Dörtnal`, robots: { index: false, follow: true } };
}
export default async function EventsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale: "tr", namespace: "Events" });
  await connection();
  // Shuffle once on the server so the browser hydrates the same photo order.
  const photos = [...eventsGalleryPhotos];
  for (let index = photos.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [photos[index], photos[other]] = [photos[other], photos[index]];
  }
  return <main className={styles.page}>
    <SiteHeader revealOnScroll />
    <section className={`hero ${styles.eventsHero}`} aria-labelledby="events-hero-heading" lang="tr">
      <Image src={eventsCover} alt={t("heroImageAlt")} className={styles.heroImage} fill sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" preload placeholder="blur" />
      <div className="hero-shade" aria-hidden="true" />
      <div className={`hero-content ${styles.heroContent}`}>
        <p className="section-eyebrow">{t("heroEyebrow")}</p>
        <h1 id="events-hero-heading" className={`hero-heading ${styles.heroTitle}`}>{t("heroTitle")}</h1>
        <p className={`hero-description ${styles.heroSubtitle}`}>{t("heroSubtitle")}</p>
      </div>
    </section>
    <EventsGallery photos={photos} label={t("galleryLabel")} previousLabel={t("galleryPrevious")} nextLabel={t("galleryNext")} photoLabel={t("galleryPhoto")} />
    <UpcomingEvents />
  </main>;
}
