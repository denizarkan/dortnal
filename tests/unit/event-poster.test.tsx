import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { EventPoster } from "../../src/components/site/event-poster";

vi.mock("@/i18n/navigation", () => ({
  getPathname: () => "/etkinlikler/test",
}));

import { eventImage } from "../../src/lib/structured-data";
import { eventInputSchema, type Occurrence } from "../../src/lib/events/model";

const VIDEO_URL = "/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4";
const STILL_URL = "/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.jpg";

describe("EventPoster video thumbnails and posters", () => {
  it("renders the captured video poster image for uploaded video thumbnails without stock venue fallbacks", () => {
    const html = renderToStaticMarkup(<EventPoster src={VIDEO_URL} alt="Etkinlik videosu" thumbnail />);
    expect(html).toContain(`<img src="${STILL_URL}"`);
    expect(html).not.toContain("/assets/images/");
  });

  it("sets the captured video poster attribute on the detail video player", () => {
    const html = renderToStaticMarkup(<EventPoster src={VIDEO_URL} alt="Etkinlik videosu" />);
    expect(html).toContain(`<video src="${VIDEO_URL}" poster="${STILL_URL}"`);
    expect(html).not.toContain("/assets/images/");
  });

  it("falls back to the video's own first frame instead of assets/images when no companion still URL exists", () => {
    const html = renderToStaticMarkup(<EventPoster src="/assets/videos/unmapped.mp4" alt="Etkinlik videosu" thumbnail />);
    expect(html).toContain('<video src="/assets/videos/unmapped.mp4#t=0.001"');
    expect(html).not.toContain("/assets/images/");
  });

  it("uses the captured companion JPEG for event OpenGraph and JSON-LD structured data", () => {
    const event = {
      ...eventInputSchema.parse({
        eventType: "karaoke",
        titleTr: "Karaoke",
        descriptionTr: "Açıklama",
        posterUrl: VIDEO_URL,
        posterAltTr: "Karaoke videosu",
        date: "2090-10-17",
        startTime: "20:00",
        endTime: "23:00",
        endNextDay: false,
        weekly: false,
        recurrenceEnabled: true,
        priceKurus: null,
      }),
      id: "8a5a16c2-8798-4f98-8642-6e6aa0064271",
      version: 1,
      createdAt: "2026-10-19T00:00:00Z",
      updatedAt: "2026-10-19T00:00:00Z",
    };
    const occurrence: Occurrence = { event, start: "2090-10-17T17:00:00.000Z", end: "2090-10-17T20:00:00.000Z" };
    expect(eventImage(occurrence)).toBe(STILL_URL);
  });
});
