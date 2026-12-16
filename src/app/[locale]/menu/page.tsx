import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { MenuBrowser } from "@/components/site/menu-browser";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { JsonLd } from "@/components/site/json-ld";
import { publicMenu } from "@/lib/menu/repository";
import { publicPageMetadata, siteUrl } from "@/lib/seo";
import { breadcrumbData, menuData } from "@/lib/structured-data";
import styles from "./page.module.css";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound();
  return publicPageMetadata("menu", locale);
}
export default async function MenuPage({ params }: Props) {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound(); setRequestLocale(locale);
  const [t, nav, menu] = await Promise.all([
    getTranslations("Menu"),
    getTranslations("Navigation"),
    publicMenu().catch(() => null),
  ]);

  return <SiteShell contentId="menu-content" mainClassName={styles.main}>
    <JsonLd value={breadcrumbData([
      { name: nav("home"), url: siteUrl("/", locale) },
      { name: nav("menu"), url: siteUrl("/menu", locale) },
    ])} />
    {menu && <JsonLd value={menuData(menu, locale)} />}
    <SiteFrame>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
        <p>{t("intro")}</p>
      </header>
      {menu ? <MenuBrowser menu={menu} locale={locale} /> : <p className={styles.unavailable}>{t("unavailable")}</p>}
    </SiteFrame>
    <UpcomingEventsCarousel locale={locale} beforeFooter />
  </SiteShell>;
}
