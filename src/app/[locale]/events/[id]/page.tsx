import type { Metadata } from "next";
import { cache } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { eventCatalog } from "@/i18n/event-catalog";
import { eventSlug, eventText, findEventByParam, formatEventDate, formatPrice, nextOccurrence, occurrenceForDate, upcomingEvents, type EventRecord } from "@/lib/events/model";
import { publicEvents } from "@/lib/events/repository";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { EventPoster } from "@/components/site/event-poster";
import { RichTextContent } from "@/components/site/rich-text-content";
import { RelatedEvents } from "@/components/site/upcoming-events";
import { JsonLd } from "@/components/site/json-ld";
import { publicMetadata, siteUrl } from "@/lib/seo";
import { breadcrumbData, eventData, eventHref, eventImage, isIndexableOccurrence } from "@/lib/structured-data";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ date?: string | string[] }>;
};

const getProgramme = cache(async () => ({ events: await publicEvents(), now: new Date() }));

function eventOccurrence(event: EventRecord, date: string | string[] | undefined, now: Date) {
  if (Array.isArray(date)) return null;
  if (date) return occurrenceForDate(event, date);
  return nextOccurrence(event, now) ?? occurrenceForDate(event, event.date);
}

function truncateMetaDescription(text: string, maxLength = 155) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [{ events, now }, { date }] = await Promise.all([getProgramme(), searchParams]);
  const event = findEventByParam(events, id);
  const occurrence = event && eventOccurrence(event, date, now);
  if (!occurrence) notFound();
  const text = eventText(occurrence.event);
  return publicMetadata(eventHref(occurrence), locale, {
    title: `${text.title} · ${formatEventDate(occurrence.start, locale)} | Dörtnal Urla`,
    description: truncateMetaDescription(text.description),
    image: eventImage(occurrence),
    index: isIndexableOccurrence(occurrence, now),
  });
}

export default async function EventPage({ params, searchParams }: Props) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [{ events, now }, { date }] = await Promise.all([getProgramme(), searchParams]);
  const event = findEventByParam(events, id);
  if (!event) notFound();
  const occurrence = eventOccurrence(event, date, now);
  if (!occurrence) notFound();
  if (id !== eventSlug(event)) {
    permanentRedirect(getPathname({ href: eventHref(occurrence), locale }));
  }
  const [t, nav] = await Promise.all([getTranslations("Events"), getTranslations("Navigation")]);
  const text = eventText(event);
  const category = eventCatalog[event.eventType];
  const related = upcomingEvents(events.filter(item => item.id !== event.id), now, 3);

  return <SiteShell contentId="event-content">
    {isIndexableOccurrence(occurrence, now) && <JsonLd value={eventData(occurrence, locale)} />}
    <JsonLd value={breadcrumbData([
      { name: nav("home"), url: siteUrl("/", locale) },
      { name: nav("events"), url: siteUrl("/events", locale) },
      { name: text.title, url: siteUrl(eventHref(occurrence), locale) },
    ])} />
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
            <EventPoster src={event.posterUrl} alt={text.alt} />
          </div>
          <div className={styles.copy}>
            <div lang="tr">
              <RichTextContent document={event.descriptionRichTr} fallback={text.description} className={styles.description} />
            </div>
            {(event.priceKurus !== null || event.priceNotes) && <section className={styles.admission}>
              <h2>{t("admissionTitle")}</h2>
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
