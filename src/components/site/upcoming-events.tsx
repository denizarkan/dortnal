import { getTranslations } from "next-intl/server";
import { publicEvents } from "@/lib/events/repository";
import { eventText, formatEventDate, formatPrice, upcomingEvents, type Occurrence } from "@/lib/events/model";
import { RefreshEvents } from "./refresh-events";
import styles from "./upcoming-events.module.css";
import { EventPoster } from "./event-poster";
import { RichTextContent } from "./rich-text-content";
import { EventProgrammeButton } from "./event-programme-button";
import { Clapperboard, MicVocal, Sparkles, Theater, type LucideIcon } from "lucide-react";
import { eventCatalog, type EventType } from "@/i18n/event-catalog";
import { EventTicket } from "./event-ticket";
import { MessagesCircle } from "@/components/ui/messages-circle";
import { EighthNotes } from "@/components/ui/eighth-notes";

const ticketIcons: Record<EventType, LucideIcon> = {
  karaoke: MicVocal,
  longTable: MessagesCircle,
  longNights: Theater,
  filmTherapy: Clapperboard,
  liveMusic: EighthNotes,
  special: Sparkles,
};

async function EventCard({ occurrence, homepage = false }: { occurrence: Occurrence; homepage?: boolean }) {
  const t = await getTranslations({ locale: "tr", namespace: "Events" });
  const { event, start, end } = occurrence;
  const text = eventText(event);
  const programme = eventCatalog[event.eventType];
  const TicketIcon = ticketIcons[event.eventType];
  return <article className={styles.card} lang="tr" data-homepage={homepage || undefined}>
    <div className={styles.media}><EventPoster src={event.posterUrl} alt={text.alt} /></div>
    <div className={styles.copy}>
      <EventTicket eventType={event.eventType}>
        <div className={styles.ticketBody}>
          <div>
            <h3 className={styles.ticketTitle}>{programme.ticketTitle ?? text.title}</h3>
            {programme.subtitle && <p className={styles.ticketSubtitle}>{programme.subtitle}</p>}
          </div>
          <div><span className={styles.scheduleLabel}>{t("dateLabel")}</span><time className={styles.scheduleValue} dateTime={start}>{formatEventDate(start, "tr")}</time></div>
        </div>
        <div className={styles.ticketStub}>
          <span className={styles.scheduleLabel}>{t("timeLabel")}</span>
          <span className={`${styles.scheduleValue} ${styles.scheduleTime}`}><time dateTime={start}>{event.startTime}</time><span aria-hidden="true">–</span><time dateTime={end}>{event.endTime}</time></span>
          <div className={styles.ticketIcon} aria-hidden="true">
            <TicketIcon size={40} strokeWidth={1.5} focusable="false" />
          </div>
        </div>
      </EventTicket>
      {event.weekly && <span className={styles.badge}>{t("weekly")}</span>}
      <RichTextContent document={event.descriptionRichTr} fallback={text.description} className={`${styles.description} ${styles.richDescription}`} />
      {(event.priceKurus !== null || event.priceNotes) && <div className={styles.admission}>
        <h4 className={styles.admissionTitle}>{t("admissionTitle")}</h4>
        {event.priceKurus !== null && <p className={styles.price}>{event.priceKurus === 0 ? t("free") : formatPrice(event.priceKurus, "tr")}</p>}
        {event.priceNotes && <p className={`${styles.description} ${styles.priceNotes}`}>{event.priceNotes}</p>}
      </div>}
      <div className={styles.eventActions}>
        <EventProgrammeButton href="/reservations" label={t("reservation")} className={`restaurant-button ${styles.programmeButton}`} />
        {homepage && <EventProgrammeButton label={t("details")} className={`restaurant-button ${styles.programmeButton}`} />}
      </div>
    </div>
  </article>;
}
export async function UpcomingEvents({ homepage = false }: { homepage?: boolean }) {
  const t = await getTranslations({ locale: "tr", namespace: "Events" });
  let occurrences: Occurrence[] = [];
  let failed = false;
  try { occurrences = upcomingEvents(await publicEvents(), new Date(), homepage ? 1 : 100); } catch { failed = true; }
  if (homepage && !occurrences.length) return <RefreshEvents />;
  const headingId = homepage ? "next-event-heading" : "upcoming-events-heading";
  return <section className={styles.section} lang="tr" aria-labelledby={headingId}>
    <RefreshEvents />
    <header className={styles.heading}><p className="section-eyebrow">{t("eyebrow")}</p><h2 id={headingId} className="section-heading">{t(homepage ? "next" : "title")}</h2></header>
    {!occurrences.length && <p className={styles.empty}>{t(failed ? "unavailable" : "empty")}</p>}
    <div className={styles.list}>{occurrences.map(occurrence => <EventCard key={occurrence.event.id} occurrence={occurrence} homepage={homepage} />)}</div>
  </section>;
}
