export const navigationItems = [
  { key: "home", href: "/", page: "home" },
  { key: "restaurant", href: "/restaurant", page: "restaurant" },
  { key: "menu", href: "/menu", page: "menu" },
  { key: "events", href: "/events", page: "events" },
  { key: "venue", href: "/venue", page: "venue" },
  { key: "story", href: "/our-story", page: "our-story" },
  { key: "reservation", href: "/reservations", page: "reservations" },
  { key: "contact", href: "/contact", page: "contact" },
] as const;

export function getNavigationItem(page: string) {
  return navigationItems.find((item) => item.page === page && item.page !== "home");
}
