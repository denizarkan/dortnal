import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { publicEvents } from "@/lib/events/repository";
import { upcomingEvents } from "@/lib/events/model";
import { localizedUrls, publicPages, siteUrl } from "@/lib/seo";
import { eventHref } from "@/lib/structured-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const events = await publicEvents().catch(() => []);
  const entries = [
    ...Object.values(publicPages).map(href => ({ href, lastModified: undefined })),
    ...upcomingEvents(events, new Date(), 48, { weeklyOccurrences: 3 }).map(occurrence => ({
      href: eventHref(occurrence),
      lastModified: occurrence.event.updatedAt,
    })),
  ];

  return entries.flatMap(({ href, lastModified }) => routing.locales.map(locale => ({
    url: siteUrl(href, locale),
    lastModified,
    alternates: { languages: localizedUrls(href) },
  })));
}
