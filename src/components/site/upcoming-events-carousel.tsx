import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { eventText, formatEventDate, upcomingEvents } from "@/lib/events/model";
import { publicEvents } from "@/lib/events/repository";
import { eventHref } from "@/lib/structured-data";
import { EventCarousel } from "./event-carousel";
import { EventPoster, eventFallbackPhoto } from "./event-poster";
import { RefreshEvents } from "./refresh-events";
import { SiteContent } from "./site-shell";
import styles from "./upcoming-events-carousel.module.css";

export async function UpcomingEventsCarousel({ locale, fullBleed = true, beforeFooter = false }: {
  locale: string;
  fullBleed?: boolean;
  beforeFooter?: boolean;
}) {
  const [t, ui, schedule] = await Promise.all([
    getTranslations("Events"),
    getTranslations("Homepage"),
    publicEvents()
      .then(events => upcomingEvents(events, new Date(), 8, { weeklyOccurrences: 3 }))
      .catch(() => null),
  ]);
  const occurrences = schedule ?? [];
  const sectionClass = [styles.programme, fullBleed && styles.fullBleed, beforeFooter && styles.beforeFooter].filter(Boolean).join(" ");

  return <section id="programme" className={sectionClass} aria-labelledby="programme-heading">
    <RefreshEvents />
    <SiteContent>
      <EventCarousel label={t("title")} previousLabel={ui("previousEvents")} nextLabel={ui("nextEvents")}
        heading={<h2 id="programme-heading">{t("title")}</h2>}
        action={<Link prefetch={false} href="/events" className={styles.textLink}>{t("all")}</Link>}>
        {occurrences.map((occurrence) => {
          const { event, start } = occurrence;
          const text = eventText(event);
          return <article key={event.id + start} className={styles.event}>
            <Link prefetch={false} href={eventHref(occurrence)} className={styles.eventLink}>
              <div className={styles.eventMedia}>
                <EventPoster src={event.posterUrl} alt={text.alt} fallbackPoster={eventFallbackPhoto(event.eventType)} thumbnail />
              </div>
              <div className={styles.eventCopy}>
                <time dateTime={start}>{formatEventDate(start, locale)}<span> · {event.startTime}</span></time>
                <h3 lang="tr">{text.title}</h3>
              </div>
            </Link>
          </article>;
        })}
      </EventCarousel>
      {!occurrences.length && <p className={styles.empty}>{t(schedule ? "empty" : "unavailable")}</p>}
    </SiteContent>
  </section>;
}
