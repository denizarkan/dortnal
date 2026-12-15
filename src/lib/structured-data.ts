import type { Locale } from "@/i18n/routing";
import videoPosters from "@/generated/video-posters.json";
import { eventText, occurrenceDate, type Occurrence } from "./events/model";
import { isVideoPoster, videoPosterImageUrl } from "./events/media";
import { imageUrl, siteOrigin, siteUrl } from "./seo";
import { siteContact } from "./site-contact";

const restaurantId = new URL("/#restaurant", siteOrigin).href;

function venueAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: siteContact.address.street,
    addressLocality: "Urla",
    addressRegion: "İzmir",
    postalCode: "35430",
    addressCountry: "TR",
  };
}

function istanbulIso(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}+03:00`;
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
        priceRange: "₺₺",
        address: venueAddress(),
        geo: {
          "@type": "GeoCoordinates",
          latitude: 38.3228,
          longitude: 26.7647,
        },
        openingHoursSpecification: siteContact.openingHours
          .filter(({ opens, closes }) => Boolean(opens && closes))
          .map(({ day, opens, closes }) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: `https://schema.org/${day}`,
            opens,
            closes,
          })),
        hasMap: siteContact.map,
        sameAs: [siteContact.instagram, "https://visiturla.com/mekanlar/dortnal-urla/"],
        image: [
          "/assets/images/dortnal_main_01.jpg",
          "/assets/images/dortnal_venue_01.jpg",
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
  if (!occurrence.event.weekly) {
    return {
      pathname: "/events/[id]",
      params: { id: occurrence.event.id },
    } as const;
  }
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
    ? (videoPosters as Record<string, string>)[event.posterUrl] ?? videoPosterImageUrl(event.posterUrl)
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
    startDate: istanbulIso(start),
    endDate: istanbulIso(end),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: [imageUrl(eventImage(occurrence))],
    location: { "@type": "Place", name: "Dörtnal", address: venueAddress() },
    performer: { "@type": "PerformingGroup", name: "Dörtnal Sahne" },
    organizer: { "@type": "Organization", "@id": restaurantId, name: "Dörtnal", url: siteUrl("/", locale) },
    ...(event.priceKurus !== null ? {
      offers: {
        "@type": "Offer",
        url: event.ticketUrl || url,
        price: event.priceKurus / 100,
        priceCurrency: "TRY",
        availability: "https://schema.org/InStock",
      },
    } : {}),
  };
}
