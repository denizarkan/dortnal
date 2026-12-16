import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export const siteOrigin = new URL("https://www.dortnalurla.com");

export const publicPages = {
  home: "/",
  restaurant: "/restaurant",
  menu: "/menu",
  allergens: "/menu/allergens",
  events: "/events",
  venue: "/venue",
  story: "/our-story",
  reservations: "/reservations",
} as const;

type PublicHref = Parameters<typeof getPathname>[0]["href"];

export function siteUrl(href: PublicHref, locale: Locale) {
  return new URL(getPathname({ href, locale }), siteOrigin).href;
}

export function localizedUrls(href: PublicHref) {
  const turkish = siteUrl(href, "tr");
  return { tr: turkish, en: siteUrl(href, "en"), "x-default": turkish };
}

export function imageUrl(src: string) {
  return new URL(src, siteOrigin).href;
}

export function publicMetadata(
  href: PublicHref,
  locale: Locale,
  { title, description, image = "/assets/images/dortnal_main_01.jpg", index = true }: {
    title: string; description: string; image?: string; index?: boolean;
  },
): Metadata {
  const canonical = siteUrl(href, locale);
  const socialImage = imageUrl(image);
  return {
    title,
    description,
    alternates: { canonical, languages: localizedUrls(href) },
    robots: { index, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: "website",
      siteName: "Dörtnal",
      url: canonical,
      locale: locale === "tr" ? "tr_TR" : "en_GB",
      alternateLocale: [locale === "tr" ? "en_GB" : "tr_TR"],
      title,
      description,
      images: [{ url: socialImage, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}

export async function publicPageMetadata(page: Exclude<keyof typeof publicPages, "allergens">, locale: Locale) {
  const t = await getTranslations({ locale, namespace: "Seo" });
  return publicMetadata(publicPages[page], locale, {
    title: t(`${page}.title`),
    description: t(`${page}.description`),
  });
}
