import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site/site-header";
import { MenuBrowser } from "@/components/site/menu-browser";
import { publicMenu } from "@/lib/menu/repository";
import styles from "@/components/site/menu.module.css";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Menu" });
  return { title: `${t("title")} | Dörtnal`, description: t("intro") };
}
export default async function MenuPage({ params }: Props) {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound(); setRequestLocale(locale);
  const t = await getTranslations("Menu");
  let menu;
  try { menu = await publicMenu(); } catch { return <main className={styles.page}><SiteHeader /><p className={styles.empty}>{t("unavailable")}</p></main>; }
  return <main className={styles.page}><SiteHeader /><MenuBrowser menu={menu} locale={locale} /></main>;
}
