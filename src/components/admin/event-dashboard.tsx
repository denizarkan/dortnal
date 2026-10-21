"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowUpRight, CalendarDays, Plus, Repeat2, Search, Trash2, Pencil } from "lucide-react";
import { adminUrl, eventText, formatEventDate, nextOccurrence, upcomingEvents, type EventRecord, type EventResult } from "@/lib/events/model";
import { deleteEventAction, toggleRecurringAction } from "@/lib/events/actions";
import styles from "./admin.module.css";
import { EventPoster } from "@/components/site/event-poster";

type Filter = "all" | "upcoming" | "weekly" | "paused" | "past";
export function EventDashboard({ events, locale, now, saved }: { events: EventRecord[]; locale: string; now: string; saved: boolean }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(saved ? t("saved") : "");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<EventRecord | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = new Date(now);
  const next = upcomingEvents(events, current, 1)[0];
  const upcoming = events.filter(event => nextOccurrence(event, current));
  const visible = events.filter(event => {
    if (![event.titleTr, event.descriptionTr].some(value => value.toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale)))) return false;
    if (filter === "weekly") return event.weekly;
    if (filter === "paused") return event.weekly && !event.recurrenceEnabled;
    if (filter === "upcoming") return !!nextOccurrence(event, current);
    if (filter === "past") return !event.weekly && !nextOccurrence(event, current);
    return true;
  }).sort((a, b) => (nextOccurrence(a, current)?.start ?? "z").localeCompare(nextOccurrence(b, current)?.start ?? "z") || b.date.localeCompare(a.date));
  useEffect(() => { const timer = setInterval(() => router.refresh(), 60_000); return () => clearInterval(timer); }, [router]);
  function handleResult(result: EventResult, success: string) {
    if (!result.ok) { setError(t(`errors.${result.error}`)); return; }
    setError(""); setMessage(success); router.refresh();
  }
  return <>
    <div className={styles.pageHeading}><div><h1>{t("events")}</h1><p>{t("intro")}</p></div><Link href={adminUrl(locale, "/events/new")} className={styles.primary}><Plus size={18} />{t("newEvent")}</Link></div>
    <div className={styles.summary}>
      <section className={styles.nextCard}>
        <div><p className={styles.eyebrow}>{t("nextEvent")}</p><h2>{next ? eventText(next.event).title : t("noNext")}</h2>{next && <p>{formatEventDate(next.start, locale)} · {next.event.startTime}</p>}<small>{t("nextHint")}</small></div>
        <ArrowUpRight size={28} aria-hidden="true" />
      </section>
      <div className={styles.stat}><CalendarDays size={21} /><strong>{upcoming.length.toString().padStart(2, "0")}</strong><span>{t("upcoming")}</span></div>
      <div className={styles.stat}><Repeat2 size={21} /><strong>{events.filter(event => event.weekly && event.recurrenceEnabled).length.toString().padStart(2, "0")}</strong><span>{t("weekly")}</span></div>
    </div>
    <div aria-live="polite">{message && <p className={styles.success}>{message}</p>}{error && <p role="alert" className={styles.error}>{error} <Link href={adminUrl(locale, "/login")}>{t("signIn")}</Link></p>}</div>
    <section className={styles.listPanel}>
      <div className={styles.toolbar}><div className={styles.filters} aria-label={t("status")}>{(["all", "upcoming", "weekly", "paused", "past"] as Filter[]).map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{t(item)}</button>)}</div><label className={styles.search}><Search size={17} /><input aria-label={t("search")} placeholder={t("search")} value={search} onChange={event => setSearch(event.target.value)} /></label></div>
      {!events.length ? <div className={styles.empty}><CalendarDays size={36} strokeWidth={1} /><h2>{t("emptyTitle")}</h2><p>{t("emptyBody")}</p><Link href={adminUrl(locale, "/events/new")} className={styles.primary}><Plus size={18} />{t("newEvent")}</Link></div> : !visible.length ? <p className={styles.empty}>{t("noResults")}</p> : <div className={styles.eventList}>
        <div className={styles.tableHead}><span>{t("event")}</span><span>{t("schedule")}</span><span>{t("status")}</span><span>{t("actions")}</span></div>
        {visible.map(event => {
          const occurrence = nextOccurrence(event, current);
          const text = eventText(event);
          return <article className={styles.eventRow} key={event.id}>
            <div className={styles.eventIdentity}>
              <EventPoster src={event.posterUrl} alt="" width={64} height={80} thumbnail />
              <div><Link href={adminUrl(locale, `/events/${event.id}`)} className={styles.eventTitle}>{text.title}</Link></div>
            </div>
            <div className={styles.rowDate}><span>{formatEventDate(occurrence?.start ?? `${event.date}T12:00:00Z`, locale)}</span><small>{event.startTime}–{event.endTime}{event.endNextDay && ` · ${t("nextDay")}`}</small></div>
            <div className={styles.statusCell}><span className={styles.badge} data-paused={event.weekly && !event.recurrenceEnabled}>{t(event.weekly ? event.recurrenceEnabled ? "everyWeek" : "stopped" : occurrence ? "once" : "finished")}</span>{event.weekly && <button type="button" role="switch" aria-checked={event.recurrenceEnabled} aria-label={t("toggleLabel", { title: text.title })} title={t(event.recurrenceEnabled ? "repeatOn" : "repeatOff")} className={styles.switch} disabled={pending} onClick={() => startTransition(async () => { try { handleResult(await toggleRecurringAction(event.id, event.version, !event.recurrenceEnabled), t("recurrenceSaved")); } catch { setError(t("errors.storage")); } })}><span /></button>}</div>
            <div className={styles.rowActions}><Link href={adminUrl(locale, `/events/${event.id}`)} className={styles.iconButton} aria-label={`${t("edit")}: ${text.title}`}><Pencil size={17} /></Link><button type="button" className={styles.iconButton} disabled={pending} aria-label={`${t("delete")}: ${text.title}`} onClick={() => { setDeleting(event); dialog.current?.showModal(); }}><Trash2 size={17} /></button></div>
          </article>;
        })}
      </div>}
    </section>
    <dialog ref={dialog} className={styles.dialog} onCancel={() => setDeleting(null)} aria-labelledby="delete-title"><h2 id="delete-title">{t("deleteTitle")}</h2><p><strong>{deleting ? eventText(deleting).title : ""}</strong></p><p>{t("deleteBody")}</p>{error && <p className={styles.error} role="alert">{error}</p>}<div className={styles.dialogActions}><button className={styles.secondary} disabled={pending} onClick={() => { dialog.current?.close(); setDeleting(null); }}>{t("cancel")}</button><button className={styles.danger} disabled={pending || !deleting} onClick={() => startTransition(async () => { if (!deleting) return; try { const result = await deleteEventAction(deleting.id, deleting.version); handleResult(result, t("deleted")); if (result.ok) { dialog.current?.close(); setDeleting(null); } } catch { setError(t("errors.storage")); } })}>{t(pending ? "working" : "confirmDelete")}</button></div></dialog>
  </>;
}
