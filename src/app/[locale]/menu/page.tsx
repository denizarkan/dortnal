import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { MenuBrowser } from "@/components/site/menu-browser";
import { UpcomingEventsCarousel } from "@/components/site/upcoming-events-carousel";
import { publicMenu } from "@/lib/menu/repository";
import styles from "./page.module.css";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Menu" });
  return { title: `${t("title")} | Dörtnal`, description: t("intro") };
}
export default async function MenuPage({ params }: Props) {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound(); setRequestLocale(locale);
  const [t, menu] = await Promise.all([
    getTranslations("Menu"),
    publicMenu().catch(() => null),
  ]);

  return <SiteShell contentId="menu-content" mainClassName={styles.main}>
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
