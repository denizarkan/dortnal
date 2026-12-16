import { describe, expect, it, vi } from "vitest";
import { renderToReadableStream } from "react-dom/server";
import type { ComponentProps } from "react";
import { eventInputSchema, eventSlug, type EventRecord } from "../../src/lib/events/model";
import EventPage from "../../src/app/[locale]/events/[id]/page";

const state = vi.hoisted(() => ({ events: [] as EventRecord[] }));
vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("notFound"); },
  permanentRedirect: (url: string) => { throw new Error(`permanentRedirect:${url}`); },
}));
vi.mock("@/lib/events/repository", () => ({ publicEvents: async () => state.events }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key, setRequestLocale: () => {} }));
vi.mock("@/components/site/site-shell", () => ({
  SiteShell: ({ children }: ComponentProps<"main">) => <main>{children}</main>,
  SiteFrame: ({ children }: ComponentProps<"div">) => <div>{children}</div>,
}));
vi.mock("@/i18n/navigation", async () => {
  const { createElement, forwardRef } = await import("react");
  return {
    getPathname: ({ href, locale }: { href: string | { params: { id: string }; query?: { date?: string } }; locale: string }) =>
      typeof href === "string"
        ? `${locale === "en" ? "/en" : ""}${href}`
        : `${locale === "en" ? "/en/events" : "/etkinlikler"}/${href.params.id}${href.query?.date ? `?date=${href.query.date}` : ""}`,
    Link: forwardRef<HTMLAnchorElement, ComponentProps<"a"> & { prefetch?: boolean }>((props, ref) => { const { prefetch, ...anchor } = props; void prefetch; return createElement("a", { ...anchor, ref }); }),
  };
});

describe("public admission notes", () => {
  it.each([
    { locale: "tr", eventType: "special", title: "Test etkinliği", priceKurus: 12550 },
    { locale: "en", eventType: "special", title: "Test etkinliği", priceKurus: 0 },
    { locale: "tr", eventType: "liveMusic", title: "Canlı Müzik", priceKurus: null },
    { locale: "en", eventType: "liveMusic", title: "Canlı Müzik", priceKurus: null },
  ])("renders the schedule, notes and ticket link for $eventType in $locale", async ({ locale, eventType, title, priceKurus }) => {
    state.events = [{
      ...eventInputSchema.parse({
        eventType, titleTr: title, descriptionTr: "Etkinlik açıklaması",
        posterUrl: "/assets/images/test.jpg", posterAltTr: "Test afişi",
        ticketUrl: "https://example.com/tickets",
        date: "2090-10-17", startTime: "19:00", endTime: "23:00", endNextDay: false,
        weekly: false, recurrenceEnabled: true, priceKurus,
        priceNotes: 'Bir içecek dahildir.\n<script>alert("test")</script>',
      }),
      id: "8a5a16c2-8798-4f98-8642-6e6aa0064271", version: 1,
      createdAt: "2026-10-19T00:00:00Z", updatedAt: "2026-10-19T00:00:00Z",
    }];
    const slug = eventSlug(state.events[0]);
    const stream = await renderToReadableStream(await EventPage({
      params: Promise.resolve({ locale, id: slug }),
      searchParams: Promise.resolve({ date: "2090-10-17" }),
    }));
    const html = await new Response(stream).text();
    expect(html).toContain(`<h1 id="event-heading" lang="tr">${title}</h1>`);
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    const structured = JSON.parse(json!);
    const eventPath = locale === "en" ? "/en/events" : "/etkinlikler";
    expect(structured).toMatchObject({
      "@type": "Event",
      name: title,
      url: `https://www.dortnalurla.com${eventPath}/${slug}`,
      startDate: "2090-10-17T19:00:00+03:00",
      endDate: "2090-10-17T23:00:00+03:00",
      location: { address: { streetAddress: "Dere Sk. No.20", postalCode: "35430" } },
    });
    if (priceKurus === null) expect(structured).not.toHaveProperty("offers");
    else expect(structured.offers).toMatchObject({ price: priceKurus / 100, priceCurrency: "TRY" });
    expect(html).toContain("19:00");
    expect(html).toContain("23:00");
    expect(html).toContain("dateLabel");
    expect(html).toContain("timeLabel");
    expect(html).toContain('href="https://example.com/tickets"');
    expect(html).toContain("Etkinlik açıklaması");
    expect(html.indexOf("<h2>admissionTitle</h2>")).toBeGreaterThan(html.indexOf("Etkinlik açıklaması"));
    if (priceKurus === null) {
      expect(html).not.toContain("data-currency");
    } else {
      expect(html).toContain(`value="${(priceKurus / 100).toFixed(2)}" data-currency="TRY">`);
    }
    expect(html).not.toContain("data-foil");
    expect(html).toContain('href="/reservations"');
    expect(html).toContain("Bir içecek dahildir.\n&lt;script&gt;");
    expect(html).not.toContain('<script>alert("test")</script>');

    await expect(EventPage({
      params: Promise.resolve({ locale, id: state.events[0].id }),
      searchParams: Promise.resolve({}),
    })).rejects.toThrow(`permanentRedirect:${eventPath}/${slug}`);
  });
});
