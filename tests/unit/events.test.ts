import { describe, expect, it } from "vitest";
import { addDays, eventInputSchema, eventSlug, eventText, findEventByParam, nextOccurrence, normalizeEventRecord, occurrenceDate, occurrenceForDate, parsePrice, slugifyEventTitle, upcomingEvents, venueInstant, type EventRecord, type LegacyEventRecord } from "../../src/lib/events/model";
import { EVENT_TYPES, eventCatalog } from "../../src/i18n/event-catalog";
const event: EventRecord = {
  id: "8a5a16c2-8798-4f98-8642-6e6aa0064271", version: 1, createdAt: "2026-10-10T00:00:00Z", updatedAt: "2026-10-10T00:00:00Z",
  eventType: "special",
  descriptionRichTr: null, descriptionRichEn: null,
  priceNotes: "",
  titleTr: "Test buluşması", titleEn: "Test gathering", descriptionTr: "Test açıklama", descriptionEn: "Test description",
  posterUrl: "/assets/images/test.jpg", posterAltTr: "Test afişi", posterAltEn: "Test poster", priceKurus: 250000,
  date: "2026-10-17", startTime: "19:00", endTime: "00:00", endNextDay: true, weekly: false, recurrenceEnabled: true, ticketUrl: "",
};
describe("event scheduling", () => {
  it("resolves only valid dates for one-time and recurring event pages", () => {
    const weekly = { ...event, weekly: true };
    const occurrence = occurrenceForDate(weekly, "2026-10-24");
    expect(occurrence).toMatchObject({ start: "2026-10-24T16:00:00.000Z", end: "2026-10-24T21:00:00.000Z" });
    expect(occurrenceDate(occurrence!.start)).toBe("2026-10-24");
    expect(occurrenceForDate(weekly, "2026-10-25")).toBeNull();
    expect(occurrenceForDate(weekly, "2026-10-10")).toBeNull();
    expect(occurrenceForDate(event, "2026-10-24")).toBeNull();
    expect(occurrenceForDate(weekly, "2026-02-30")).toBeNull();
  });
  it("uses Istanbul time independently of the server timezone and crosses midnight", () => {
    expect(venueInstant("2026-10-17", "19:00").toISOString()).toBe("2026-10-17T16:00:00.000Z");
    expect(nextOccurrence(event, new Date("2026-10-17T15:00:00Z"))).toMatchObject({ start: "2026-10-17T16:00:00.000Z", end: "2026-10-17T21:00:00.000Z" });
  });
  it("includes an event at its start, then advances immediately after the start", () => {
    expect(nextOccurrence(event, new Date("2026-10-17T16:00:00Z"))).not.toBeNull();
    expect(nextOccurrence(event, new Date("2026-10-17T16:00:00.001Z"))).toBeNull();
  });
  it("advances weekly without replaying missed dates, including year boundaries", () => {
    const weekly = { ...event, weekly: true };
    expect(nextOccurrence(weekly, new Date("2026-10-17T17:00:00Z"))?.start).toBe("2026-10-24T16:00:00.000Z");
    expect(nextOccurrence(weekly, new Date("2027-01-01T00:00:00Z"))?.start).toBe("2027-01-02T16:00:00.000Z");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
  it("removes paused recurring events from homepage selection and restores the next date", () => {
    const paused = { ...event, weekly: true, recurrenceEnabled: false };
    expect(upcomingEvents([paused], new Date("2026-10-10"))).toEqual([]);
    expect(nextOccurrence({ ...paused, recurrenceEnabled: true }, new Date("2026-11-01"))?.start).toBe("2026-11-07T16:00:00.000Z");
  });
  it("chooses the nearest occurrence across one-time and weekly events", () => {
    const weekly = { ...event, id: "weekly", date: "2026-10-10", weekly: true };
    const once = { ...event, id: "once", date: "2026-10-15" };
    expect(upcomingEvents([weekly, once], new Date("2026-10-14"), 1)[0].event.id).toBe("once");
  });
  it("lists the next three weekly dates separately alongside one-time events", () => {
    const karaoke = { ...event, id: "karaoke", eventType: "karaoke" as const, date: "2026-12-04", weekly: true };
    const once = { ...event, id: "once", date: "2026-12-12" };
    const paused = { ...karaoke, id: "paused", recurrenceEnabled: false };
    const dates = upcomingEvents([karaoke, once, paused], new Date("2026-12-07"), 8, { weeklyOccurrences: 3 });
    expect(dates.map(({ event, start, end }) => [event.id, start, end])).toEqual([
      ["karaoke", "2026-12-11T16:00:00.000Z", "2026-12-11T21:00:00.000Z"],
      ["once", "2026-12-12T16:00:00.000Z", "2026-12-12T21:00:00.000Z"],
      ["karaoke", "2026-12-18T16:00:00.000Z", "2026-12-18T21:00:00.000Z"],
      ["karaoke", "2026-12-25T16:00:00.000Z", "2026-12-25T21:00:00.000Z"],
    ]);
  });
});
describe("event validation", () => {
  it("accepts optional HTTPS ticket links and normalizes older records", () => {
    expect(eventInputSchema.parse({ ...event, ticketUrl: "https://tickets.example/event" }).ticketUrl).toBe("https://tickets.example/event");
    expect(eventInputSchema.safeParse({ ...event, ticketUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(eventInputSchema.safeParse({ ...event, ticketUrl: "http://tickets.example" }).success).toBe(false);
    const legacy = { ...event } as LegacyEventRecord;
    delete legacy.ticketUrl;
    expect(normalizeEventRecord(legacy).ticketUrl).toBe("");
  });
  it("accepts exactly the fixed choices and uses their canonical programme names", () => {
    for (const eventType of EVENT_TYPES.filter(type => type !== "special")) {
      const parsed = eventInputSchema.parse({ ...event, eventType, titleTr: "Overridden", titleEn: "Overridden" });
      expect(parsed.titleTr).toBe(eventCatalog[eventType].tr);
      expect(parsed.titleEn).toBe(eventCatalog[eventType].en);
    }
    expect(eventInputSchema.safeParse({ ...event, eventType: "other" }).success).toBe(false);
  });
  it("requires and preserves the Turkish custom name without requiring an English name", () => {
    expect(eventInputSchema.parse(event).titleTr).toBe("Test buluşması");
    expect(eventInputSchema.safeParse({ ...event, titleTr: "  " }).success).toBe(false);
    expect(eventInputSchema.safeParse({ ...event, titleEn: undefined }).success).toBe(true);
  });
  it("does not reintroduce retired artist fields from stale editor payloads", () => {
    const parsed = eventInputSchema.parse({ ...event, artists: [{ nameTr: "Şafak Uzun" }], hostTr: "Şafak", hostEn: "Safak" });
    expect(parsed).not.toHaveProperty("artists");
    expect(parsed).not.toHaveProperty("hostTr");
    expect(parsed).not.toHaveProperty("hostEn");
  });
  it("drops retired fields from legacy records while preserving event descriptions", () => {
    const legacy: LegacyEventRecord = { ...event, titleTr: "Filmoterapi", titleEn: "Film therapy", artists: [{ nameTr: "Eski sanatçı" }], hostTr: "Dr. Onat, konuk", hostEn: "Dr. Onat, guest" };
    delete legacy.eventType;
    delete legacy.priceNotes;
    const normalized = normalizeEventRecord(legacy);
    expect(normalized.eventType).toBe("filmTherapy");
    expect(normalized.titleEn).toBe("Film therapy");
    expect(normalized).not.toHaveProperty("artists");
    expect(normalized).not.toHaveProperty("hostTr");
    expect(normalized).not.toHaveProperty("hostEn");
    expect(normalized.descriptionTr).toBe(event.descriptionTr);
    expect(normalized.priceNotes).toBe("");
    expect(normalizeEventRecord({ ...legacy, titleTr: "Özel buluşma" }).eventType).toBe("special");
    expect(normalizeEventRecord({ ...legacy, titleTr: "CANLI MÜZİK" }).eventType).toBe("liveMusic");
  });
  it("requires Turkish content, a valid poster, and a real calendar date", () => {
    expect(eventInputSchema.safeParse(event).success).toBe(true);
    for (const invalid of [{ titleTr: "  " }, { date: "2026-02-30" }, { date: "2026-13-17" }, { startTime: "30:10" }, { posterUrl: "javascript:alert(1)" }, { posterUrl: "/api/local-posters/../events.json" }, { posterUrl: "https://attacker.example/photo.jpg" }]) {
      expect(eventInputSchema.safeParse({ ...event, ...invalid }).success).toBe(false);
    }
  });
  it("saves without any English fields and always selects Turkish public content", () => {
    const parsed = eventInputSchema.parse({ ...event, titleEn: undefined, descriptionEn: undefined, descriptionRichEn: undefined, posterAltEn: undefined });
    expect(parsed.titleTr).toBe(event.titleTr);
    expect(eventText(event)).toEqual({ title: event.titleTr, description: event.descriptionTr, alt: event.posterAltTr });
  });
  it("rejects ambiguous end times, excessive duration, negative and fractional kuruş", () => {
    for (const invalid of [{ endNextDay: false }, { endTime: "20:00", endNextDay: true }, { priceKurus: -1 }, { priceKurus: 1.5 }]) expect(eventInputSchema.safeParse({ ...event, ...invalid }).success).toBe(false);
  });
  it("distinguishes omitted admission from free admission without rounding errors", () => {
    expect(parsePrice("")).toBeNull(); expect(parsePrice("0")).toBe(0);
    expect(parsePrice("2500")).toBe(250000); expect(parsePrice("19,90")).toBe(1990);
    expect(parsePrice("0.29")).toBe(29); expect(parsePrice("2.500,00")).toBeNaN();
  });
  it("accepts optional multiline admission notes and limits their length", () => {
    expect(eventInputSchema.parse({ ...event, priceNotes: undefined }).priceNotes).toBe("");
    expect(eventInputSchema.parse({ ...event, priceNotes: "  Bir içecek dahildir.\nÖdeme kapıda.  " }).priceNotes).toBe("Bir içecek dahildir.\nÖdeme kapıda.");
    expect(eventInputSchema.safeParse({ ...event, priceNotes: "x".repeat(2000) }).success).toBe(true);
    expect(eventInputSchema.safeParse({ ...event, priceNotes: "x".repeat(2001) }).success).toBe(false);
  });
  it("builds readable Turkish-safe event slugs and resolves canonical, legacy UUID, and renamed slug params", () => {
    expect(slugifyEventTitle("Yılbaşı Gecesi & Canlı Müzik — Şafak'la!")).toBe("yilbasi-gecesi-canli-muzik-safak-la");
    expect(eventSlug(event)).toBe("test-bulusmasi-8a5a16c2");
    expect(findEventByParam([event], "test-bulusmasi-8a5a16c2")).toBe(event);
    expect(findEventByParam([event], event.id)).toBe(event);
    expect(findEventByParam([event], "eski-baslik-8a5a16c2")).toBe(event);
    expect(findEventByParam([event], "missing-event-deadbeef")).toBeUndefined();
  });
});
