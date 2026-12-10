import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { eventText, formatEventDate, occurrenceDate, upcomingEvents, VENUE_TIMEZONE, type Occurrence } from "@/lib/events/model";
import { publicEvents } from "@/lib/events/repository";
import { EventPoster, eventFallbackPhoto } from "./event-poster";
import { RefreshEvents } from "./refresh-events";
import styles from "./upcoming-events.module.css";

function EventCard({ occurrence, locale }: { occurrence: Occurrence; locale: string }) {
  const { event, start } = occurrence;
  const text = eventText(event);

  return <article>
    <Link prefetch={false} className={styles.card} href={{
      pathname: "/events/[id]", params: { id: event.id }, query: { date: occurrenceDate(start) },
    }}>
      <div className={styles.poster}>
        <EventPoster src={event.posterUrl} alt="" width={640} fallbackPoster={eventFallbackPhoto(event.eventType)} thumbnail />
      </div>
      <div className={styles.cardBody}>
        <time dateTime={start}>{formatEventDate(start, locale)} · {event.startTime}</time>
        <div className={styles.cardTitle}>
          <h3 lang="tr">{text.title}</h3>
          <ArrowUpRight size={20} aria-hidden="true" />
        </div>
      </div>
    </Link>
  </article>;
}

export async function UpcomingEvents({ locale }: { locale: string }) {
  const [t, schedule] = await Promise.all([
    getTranslations("Events"),
    publicEvents().then(events => upcomingEvents(events, new Date(), 100, { weeklyOccurrences: 3 })).catch(() => null),
  ]);
  const monthFormat = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "tr-TR", {
    month: "long", year: "numeric", timeZone: VENUE_TIMEZONE,
  });
  const months = new Map<string, Occurrence[]>();
  for (const occurrence of schedule ?? []) {
    const month = occurrenceDate(occurrence.start).slice(0, 7);
    const group = months.get(month);
    if (group) group.push(occurrence);
    else months.set(month, [occurrence]);
  }

  return <section id="events-agenda" aria-label={t("title")} className={styles.agenda}>
    <RefreshEvents />
    {Array.from(months, ([month, occurrences]) => <section className={styles.month} key={month} aria-labelledby={`agenda-month-${month}`}>
      <h2 id={`agenda-month-${month}`}>{monthFormat.format(new Date(occurrences[0].start))}</h2>
      <ul className={styles.grid}>
        {occurrences.map(occurrence => <li key={`${occurrence.event.id}-${occurrence.start}`}><EventCard occurrence={occurrence} locale={locale} /></li>)}
      </ul>
    </section>)}
    {!months.size && <p className={styles.empty}>{t(schedule ? "empty" : "unavailable")}</p>}
  </section>;
}

export async function RelatedEvents({ occurrences, locale }: { occurrences: Occurrence[]; locale: string }) {
  if (!occurrences.length) return null;
  const t = await getTranslations("Events");
  return <section aria-labelledby="related-events-heading" className={styles.agenda}>
    <header className={styles.relatedHeader}>
      <h2 id="related-events-heading">{t("relatedEvents")}</h2>
      <Link prefetch={false} href="/events">{t("all")} <ArrowUpRight size={18} aria-hidden="true" /></Link>
    </header>
    <ul className={styles.grid}>
      {occurrences.map(occurrence => <li key={occurrence.event.id}><EventCard occurrence={occurrence} locale={locale} /></li>)}
    </ul>
  </section>;
}
