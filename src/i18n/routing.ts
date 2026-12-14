import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["tr", "en"],
  defaultLocale: "tr",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
  pathnames: {
    "/": "/",
    "/restaurant": "/restaurant",
    "/menu": "/menu",
    "/menu/allergens": { tr: "/menu/alerjen-besin-degerleri", en: "/menu/allergens" },
    "/events": { tr: "/etkinlikler", en: "/events" },
    "/events/[id]": { tr: "/etkinlikler/[id]", en: "/events/[id]" },
    "/venue": { tr: "/mekan", en: "/venue" },
    "/our-story": { tr: "/hikayemiz", en: "/our-story" },
    "/reservations": { tr: "/rezervasyon", en: "/reservations" },
    "/legal/privacy": { tr: "/yasal/gizlilik", en: "/legal/privacy" },
    "/legal/cookies": { tr: "/yasal/cerezler", en: "/legal/cookies" },
    "/legal/terms": { tr: "/yasal/kullanim-kosullari", en: "/legal/terms" },
    "/admin": "/admin",
    "/admin/login": "/admin/login",
    "/admin/password": "/admin/password",
    "/admin/menu": "/admin/menu",
    "/admin/events/new": "/admin/events/new",
    "/admin/events/[id]": "/admin/events/[id]",
  },
});

export type Locale = (typeof routing.locales)[number];
