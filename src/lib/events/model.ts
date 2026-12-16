import { z } from "zod";
import { EVENT_TYPES, eventCatalog, inferEventType, type EventType } from "@/i18n/event-catalog";
import { isRichTextDocument, richTextToPlain, type RichTextDocument } from "./rich-text";

export const VENUE_TIMEZONE = "Europe/Istanbul";
export const DAY = 86_400_000;
export const WEEK = 7 * DAY;
export function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}
export function venueInstant(date: string, time: string) {
  const target = Date.parse(`${date}T${time}:00Z`);
  let instant = target;
  const format = new Intl.DateTimeFormat("en-CA", {
    timeZone: VENUE_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  });
  for (let attempt = 0; attempt < 3; attempt++) {
    const parts = Object.fromEntries(format.formatToParts(instant).map(({ type, value }) => [type, value]));
    const wallTime = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    instant += target - wallTime;
  }
  return new Date(instant);
}
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value && value >= "2020-01-01" && value <= "2100-12-31";
});
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const requiredText = (max: number) => z.string().trim().min(1).max(max);
export function isPosterUrl(value: string) {
  if (/^\/api\/(?:local-posters|event-media)\/[a-f0-9-]+\.(png|jpg|webp|mp4|webm)$/.test(value)) return true;
  if (/^\/assets\/images\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(value)) return true;
  if (/^\/assets\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm)$/.test(value)) return true;
  return false;
}
export const eventInputSchema = z.object({
  eventType: z.enum(EVENT_TYPES),
  titleTr: requiredText(160),
  descriptionTr: requiredText(12000),
  descriptionRichTr: z.custom<RichTextDocument>(isRichTextDocument).nullable().default(null),
  posterAltTr: requiredText(300),
  posterUrl: z.string().max(2048).refine(isPosterUrl),
  date, startTime: time, endTime: time, endNextDay: z.boolean(),
  weekly: z.boolean(), recurrenceEnabled: z.boolean(),
  priceKurus: z.number().int().min(0).max(100_000_000).nullable(),
  priceNotes: z.string().trim().max(2000).default(""),
  ticketUrl: z.string().trim().max(2048).refine(value => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch { return false; }
  }).default(""),
}).refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.date) || !Number.isFinite(Date.parse(`${value.date}T${value.startTime}:00Z`)) || !Number.isFinite(Date.parse(`${value.date}T${value.endTime}:00Z`))) return false;
  const start = venueInstant(value.date, value.startTime).valueOf();
  const end = venueInstant(value.endNextDay ? addDays(value.date, 1) : value.date, value.endTime).valueOf();
  return end > start && end - start <= DAY;
}, { path: ["endTime"], message: "invalidDuration" })
  .refine(value => !value.descriptionRichTr || !!richTextToPlain(value.descriptionRichTr), { path: ["descriptionTr"], message: "required" })
  .transform(value => ({
    ...value,
    descriptionTr: value.descriptionRichTr ? richTextToPlain(value.descriptionRichTr) : value.descriptionTr,
    titleTr: value.eventType === "special" ? value.titleTr : eventCatalog[value.eventType].tr,
    // Populate legacy storage columns from Turkish; English is no longer an editable event language.
    titleEn: value.eventType === "special" ? value.titleTr : eventCatalog[value.eventType].tr,
    descriptionEn: value.descriptionRichTr ? richTextToPlain(value.descriptionRichTr) : value.descriptionTr,
    descriptionRichEn: value.descriptionRichTr,
    posterAltEn: value.posterAltTr,
  }));
export type EventInput = z.infer<typeof eventInputSchema>;
export type EventRecord = EventInput & { id: string; version: number; createdAt: string; updatedAt: string };
export type LegacyEventRecord = Omit<EventRecord, "eventType" | "descriptionRichTr" | "descriptionRichEn" | "priceNotes" | "ticketUrl"> & {
  eventType?: EventType;
  artists?: unknown;
  hostTr?: string; hostEn?: string;
  descriptionRichTr?: RichTextDocument | null; descriptionRichEn?: RichTextDocument | null;
  priceNotes?: string | null;
  ticketUrl?: string | null;
};

// Retired fields must not return through old local files or cached records.
export function normalizeEventRecord(event: LegacyEventRecord): EventRecord {
  const record = { ...event };
  delete record.artists;
  delete record.hostTr;
  delete record.hostEn;
  return {
    ...record,
    eventType: event.eventType ?? inferEventType(event.titleTr),
    descriptionRichTr: event.descriptionRichTr ?? null,
    descriptionRichEn: event.descriptionRichEn ?? null,
    priceNotes: event.priceNotes ?? "",
    ticketUrl: event.ticketUrl ?? "",
  };
}
export type Occurrence = { event: EventRecord; start: string; end: string };
export function occurrenceDate(instant: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: VENUE_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(instant));
}
export function occurrenceForDate(event: EventRecord, requestedDate: string): Occurrence | null {
  if (!date.safeParse(requestedDate).success || requestedDate < event.date) return null;
  const days = (Date.parse(`${requestedDate}T12:00:00Z`) - Date.parse(`${event.date}T12:00:00Z`)) / DAY;
  if (event.weekly ? days % 7 !== 0 : days !== 0) return null;
  return {
    event,
    start: venueInstant(requestedDate, event.startTime).toISOString(),
    end: venueInstant(event.endNextDay ? addDays(requestedDate, 1) : requestedDate, event.endTime).toISOString(),
  };
}
export type EventResult = { ok: true; event?: EventRecord } | { ok: false; error: "invalid" | "unauthorized" | "conflict" | "storage" | "upload" | "missing"; fields?: string[] };
export function parsePrice(value: string): number | null {
  if (!value.trim()) return null;
  if (!/^\d{1,7}([.,]\d{1,2})?$/.test(value.trim())) return NaN;
  const [whole, fraction = ""] = value.trim().replace(",", ".").split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export function nextOccurrence(event: EventRecord, now = new Date()): Occurrence | null {
  if (event.weekly && !event.recurrenceEnabled) return null;
  let date = event.date;
  let start = venueInstant(date, event.startTime);
  if (event.weekly && start < now) {
    const weeks = Math.max(0, Math.floor((now.valueOf() - start.valueOf()) / WEEK));
    date = addDays(date, weeks * 7);
    start = venueInstant(date, event.startTime);
    if (start < now) { date = addDays(date, 7); start = venueInstant(date, event.startTime); }
  }
  if (start < now) return null;
  const end = venueInstant(event.endNextDay ? addDays(date, 1) : date, event.endTime);
  return { event, start: start.toISOString(), end: end.toISOString() };
}
export function upcomingEvents(events: EventRecord[], now = new Date(), limit = 12, { weeklyOccurrences = 1 } = {}) {
  const occurrences = events.flatMap(event => {
    const dates: Occurrence[] = [];
    const count = event.weekly ? Math.min(limit, weeklyOccurrences) : 1;
    let from = now;
    for (let i = 0; i < count; i++) {
      const occurrence = nextOccurrence(event, from);
      if (!occurrence) break;
      dates.push(occurrence);
      // The start itself is inclusive, so resume just after it.
      from = new Date(Date.parse(occurrence.start) + 1);
    }
    return dates;
  });
  return occurrences.sort((a, b) => a.start.localeCompare(b.start) || a.event.id.localeCompare(b.event.id)).slice(0, limit);
}
export function eventText(event: EventInput) {
  return { title: event.titleTr, description: event.descriptionTr, alt: event.posterAltTr };
}
const turkishSlugMap: Record<string, string> = {
  ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i", İ: "i", ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
};
export function slugifyEventTitle(title: string) {
  return title
    .replace(/[çÇğĞıIİöÖşŞüÜ]/g, char => turkishSlugMap[char] ?? char)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}
export function eventSlug(event: Pick<EventRecord, "id" | "titleTr">) {
  const shortId = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(event.id)
    ? event.id.slice(0, 8).toLowerCase()
    : event.id;
  const base = slugifyEventTitle(event.titleTr);
  return base ? `${base}-${shortId}` : event.id;
}
export function findEventByParam(events: EventRecord[], param: string): EventRecord | undefined {
  const exact = events.find(item => item.id === param || eventSlug(item) === param);
  if (exact) return exact;
  const suffix = /(?:^|-)([a-f0-9]{8})$/i.exec(param)?.[1]?.toLowerCase();
  if (!suffix) return undefined;
  const matches = events.filter(item => item.id.toLowerCase().startsWith(suffix));
  return matches.length === 1 ? matches[0] : undefined;
}
export function formatEventDate(instant: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "tr-TR", { timeZone: VENUE_TIMEZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(instant));
}
export function formatPrice(kurus: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: kurus % 100 === 0 ? 0 : 2 }).format(kurus / 100);
}
export function adminUrl(locale: string, suffix = "") { return `${locale === "en" ? "/en" : ""}/admin${suffix}`; }
