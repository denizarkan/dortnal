import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { eventCatalog } from "@/i18n/event-catalog";
import { eventText, formatEventDate, formatPrice, nextOccurrence, occurrenceForDate, upcomingEvents } from "@/lib/events/model";
import { publicEvents } from "@/lib/events/repository";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { EventPoster, eventFallbackPhoto } from "@/components/site/event-poster";
import { RichTextContent } from "@/components/site/rich-text-content";
import { RelatedEvents } from "@/components/site/upcoming-events";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ date?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const event = (await publicEvents()).find(item => item.id === id);
  return { title: event ? `${eventText(event).title} | Dörtnal` : "Dörtnal", robots: { index: false, follow: true } };
}

export default async function EventPage({ params, searchParams }: Props) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const { date } = await searchParams;
  if (Array.isArray(date)) notFound();
  const events = await publicEvents();
  const event = events.find(item => item.id === id);
  if (!event) notFound();
  const occurrence = date ? occurrenceForDate(event, date) : nextOccurrence(event) ?? occurrenceForDate(event, event.date);
  if (!occurrence) notFound();
  const t = await getTranslations("Events");
  const text = eventText(event);
  const category = eventCatalog[event.eventType];
  const related = upcomingEvents(events.filter(item => item.id !== event.id), new Date(), 3);

  return <SiteShell contentId="event-content">
    <SiteFrame>
      <div className={styles.detail}>
        <Link href="/events" className={styles.back}><ArrowLeft size={20} aria-hidden="true" />{t("all")}</Link>
        <article className={styles.layout} aria-labelledby="event-heading">
          <header className={styles.intro}>
            <h1 id="event-heading" lang="tr">{text.title}</h1>
            {category.subtitle && <p className={styles.subtitle} lang="tr">{category.subtitle}</p>}
          </header>
          <div className={styles.content}>
            <dl className={styles.schedule}>
              <div>
                <dt className="sr-only">{t("dateLabel")}</dt>
                <dd className={styles.eventDate}><time dateTime={occurrence.start}>{formatEventDate(occurrence.start, locale)}</time></dd>
              </div>
              <div>
                <dt className="sr-only">{t("timeLabel")}</dt>
                <dd className={styles.eventTime}>
                  <time dateTime={occurrence.start}>{event.startTime}</time> – <time dateTime={occurrence.end}>{event.endTime}</time>
                </dd>
              </div>
            </dl>
            <div className={styles.actions}>
              <Link className={styles.primaryAction} href="/reservations">{t("reservation")}<ArrowUpRight size={24} aria-hidden="true" /></Link>
              {event.ticketUrl && <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer">{t("buyTicket")}<ArrowUpRight size={20} aria-hidden="true" /></a>}
            </div>
          </div>
          <div className={styles.poster}>
            <EventPoster src={event.posterUrl} alt={text.alt} fallbackPoster={eventFallbackPhoto(event.eventType)} />
          </div>
          <div className={styles.copy}>
            <div lang="tr">
              <RichTextContent document={event.descriptionRichTr} fallback={text.description} className={styles.description} />
            </div>
            {(event.priceKurus !== null || event.priceNotes) && <section className={styles.admission}>
              <h3>{t("admissionTitle")}</h3>
              {event.priceKurus !== null && <data className={styles.admissionPrice} value={(event.priceKurus / 100).toFixed(2)} data-currency="TRY">
                {event.priceKurus === 0 ? t("free") : formatPrice(event.priceKurus, locale)}
              </data>}
              {event.priceNotes && <p lang="tr">{event.priceNotes}</p>}
            </section>}
          </div>
        </article>
      </div>
      <RelatedEvents occurrences={related} locale={locale} />
    </SiteFrame>
  </SiteShell>;
}
