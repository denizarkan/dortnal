import type { Locale } from "@/i18n/routing";
import videoPosters from "@/generated/video-posters.json";
import { eventText, occurrenceDate, type Occurrence } from "./events/model";
import { isVideoPoster } from "./events/media";
import { imageUrl, siteOrigin, siteUrl } from "./seo";
import { siteContact } from "./site-contact";

const restaurantId = new URL("/#restaurant", siteOrigin).href;

function venueAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: siteContact.address.street,
    addressLocality: "Urla",
    addressRegion: "İzmir",
    addressCountry: "TR",
  };
}

export function homeData(locale: Locale, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": new URL("/#website", siteOrigin).href,
        name: "Dörtnal",
        alternateName: "Dörtnal Urla",
        url: siteOrigin.href,
        inLanguage: ["tr", "en"],
        publisher: { "@id": restaurantId },
      },
      {
        "@type": "Restaurant",
        "@id": restaurantId,
        name: "Dörtnal",
        description,
        url: siteUrl("/", locale),
        telephone: siteContact.telephone.slice("tel:".length),
        email: siteContact.email,
        address: venueAddress(),
        openingHoursSpecification: siteContact.openingHours.map(({ day, opens, closes }) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: day,
          opens: opens ?? "00:00",
          closes: closes ?? "00:00",
        })),
        hasMap: siteContact.map,
        sameAs: [siteContact.instagram, "https://visiturla.com/mekanlar/dortnal-urla/"],
        image: [
          "/assets/images/dortnal_main_01.jpg",
          "/assets/images/dortnal_food_07.avif",
          "/assets/images/dortnal_venue_12.jpg",
        ].map(imageUrl),
        servesCuisine: locale === "tr" ? ["Ege mezeleri", "Ocakbaşı", "Taş fırın pizza"] : ["Aegean meze", "Charcoal grill", "Stone-oven pizza"],
        menu: siteUrl("/menu", locale),
        acceptsReservations: siteUrl("/reservations", locale),
      },
    ],
  };
}

export function eventHref(occurrence: Occurrence) {
  return {
    pathname: "/events/[id]",
    params: { id: occurrence.event.id },
    query: { date: occurrenceDate(occurrence.start) },
  } as const;
}

export function isIndexableOccurrence({ event, end }: Occurrence, now: Date) {
  return end >= now.toISOString() && (!event.weekly || event.recurrenceEnabled);
}

export function eventImage({ event }: Occurrence) {
  const poster = isVideoPoster(event.posterUrl)
    ? (videoPosters as Record<string, string>)[event.posterUrl]
    : event.posterUrl;
  return poster || "/assets/images/dortnal_venue_12.jpg";
}

export function eventData(occurrence: Occurrence, locale: Locale) {
  const { event, start, end } = occurrence;
  const text = eventText(event);
  const url = siteUrl(eventHref(occurrence), locale);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": new URL("#event", url).href,
    name: text.title,
    description: text.description,
    url,
    startDate: start,
    endDate: end,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: [imageUrl(eventImage(occurrence))],
    location: { "@type": "Place", name: "Dörtnal", address: venueAddress() },
    organizer: { "@type": "Organization", "@id": restaurantId, name: "Dörtnal", url: siteUrl("/", locale) },
    ...(event.ticketUrl && event.priceKurus !== null ? {
      offers: { "@type": "Offer", url: event.ticketUrl, price: event.priceKurus / 100, priceCurrency: "TRY" },
    } : {}),
  };
}
