import { describe, expect, it, vi } from "vitest";
import { renderToReadableStream } from "react-dom/server";
import type { ComponentProps } from "react";
import { eventInputSchema, type EventRecord } from "../../src/lib/events/model";
import EventPage from "../../src/app/[locale]/events/[id]/page";

const state = vi.hoisted(() => ({ events: [] as EventRecord[] }));
vi.mock("@/lib/events/repository", () => ({ publicEvents: async () => state.events }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key, setRequestLocale: () => {} }));
vi.mock("@/components/site/site-shell", () => ({
  SiteShell: ({ children }: ComponentProps<"main">) => <main>{children}</main>,
  SiteFrame: ({ children }: ComponentProps<"div">) => <div>{children}</div>,
}));
vi.mock("@/i18n/navigation", async () => {
  const { createElement, forwardRef } = await import("react");
  return { Link: forwardRef<HTMLAnchorElement, ComponentProps<"a"> & { prefetch?: boolean }>((props, ref) => { const { prefetch, ...anchor } = props; void prefetch; return createElement("a", { ...anchor, ref }); }) };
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
    const stream = await renderToReadableStream(await EventPage({
      params: Promise.resolve({ locale, id: state.events[0].id }),
      searchParams: Promise.resolve({ date: "2090-10-17" }),
    }));
    const html = await new Response(stream).text();
    expect(html.split(title)).toHaveLength(2);
    expect(html).toContain("19:00");
    expect(html).toContain("23:00");
    expect(html).toContain("dateLabel");
    expect(html).toContain("timeLabel");
    expect(html).toContain('href="https://example.com/tickets"');
    expect(html).toContain("Etkinlik açıklaması");
    expect(html.indexOf("<h3>admissionTitle</h3>")).toBeGreaterThan(html.indexOf("Etkinlik açıklaması"));
    if (priceKurus === null) {
      expect(html).not.toContain("data-currency");
    } else {
      expect(html).toContain(`value="${(priceKurus / 100).toFixed(2)}" data-currency="TRY">`);
    }
    expect(html).not.toContain("data-foil");
    expect(html).toContain('href="/reservations"');
    expect(html).toContain("Bir içecek dahildir.\n&lt;script&gt;");
    expect(html).not.toContain('<script>alert("test")</script>');
  });
});
