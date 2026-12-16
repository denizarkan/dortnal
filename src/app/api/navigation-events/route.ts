import { NextResponse } from "next/server";
import { eventSlug, eventText, upcomingEvents } from "@/lib/events/model";
import { publicEvents } from "@/lib/events/repository";

export async function GET() {
  try {
    const events = upcomingEvents(await publicEvents(), new Date(), 4, { weeklyOccurrences: 4 })
      .map(({ event, start }) => ({
        id: event.id,
        slug: eventSlug(event),
        start,
        time: event.startTime,
        title: eventText(event).title,
        posterUrl: event.posterUrl,
        posterAlt: eventText(event).alt,
        eventType: event.eventType,
        weekly: event.weekly,
        ticketUrl: event.ticketUrl,
      }));
    return NextResponse.json(events, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  }
}
