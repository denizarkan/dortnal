import { describe, expect, it, vi } from "vitest";
import { renderToReadableStream } from "react-dom/server";
import type { ComponentProps } from "react";
import { eventInputSchema, type EventRecord } from "../../src/lib/events/model";
import { UpcomingEvents } from "../../src/components/site/upcoming-events";

const state = vi.hoisted(() => ({ events: [] as EventRecord[] }));
vi.mock("@/lib/events/repository", () => ({ publicEvents: async () => state.events }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("../../src/components/site/refresh-events", () => ({ RefreshEvents: () => null }));
vi.mock("@/i18n/navigation", async () => {
  const { createElement, forwardRef } = await import("react");
  return { Link: forwardRef<HTMLAnchorElement, ComponentProps<"a"> & { prefetch?: boolean }>((props, ref) => { const { prefetch, ...anchor } = props; void prefetch; return createElement("a", { ...anchor, ref }); }) };
});

describe("public admission notes", () => {
  it.each([
    { homepage: false, eventType: "special", title: "Test etkinliği" },
    { homepage: true, eventType: "special", title: "Test etkinliği" },
    { homepage: false, eventType: "liveMusic", title: "Canlı Müzik" },
    { homepage: true, eventType: "liveMusic", title: "Canlı Müzik" },
  ])("renders notes and tickets for $eventType (homepage: $homepage)", async ({ homepage, eventType, title }) => {
    state.events = [{
      ...eventInputSchema.parse({
        eventType, titleTr: title, descriptionTr: "Etkinlik açıklaması",
        posterUrl: "/assets/images/test.jpg", posterAltTr: "Test afişi",
        date: "2090-10-17", startTime: "19:00", endTime: "23:00", endNextDay: false,
        weekly: false, recurrenceEnabled: true, priceKurus: null,
        priceNotes: 'Bir içecek dahildir.\n<script>alert("test")</script>',
      }),
      id: "8a5a16c2-8798-4f98-8642-6e6aa0064271", version: 1,
      createdAt: "2026-10-19T00:00:00Z", updatedAt: "2026-10-19T00:00:00Z",
    }];
    const stream = await renderToReadableStream(await UpcomingEvents({ homepage }));
    const html = await new Response(stream).text();
    expect(html.split(title)).toHaveLength(2);
    expect(html).toContain("19:00");
    expect(html).toContain("23:00");
    expect(html).toContain("dateLabel");
    expect(html).toContain("timeLabel");
    expect(html).toContain(`data-event-type="${eventType}"`);
    expect(html).toContain('data-foil="layered"');
    expect(html).toContain('data-slot="magnetic-glow-button"');
    expect(html).toContain('href="/reservations"');
    expect(html).toContain("Bir içecek dahildir.\n&lt;script&gt;");
    expect(html).not.toContain('<script>alert("test")</script>');
  });
});
