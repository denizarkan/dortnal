import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getNavigationItem, navigationItems } from "@/lib/navigation";
import { SiteHeader } from "@/components/site/site-header";

type Props = { params: Promise<{ locale: string; page: string }> };

export function generateStaticParams() {
  return navigationItems.filter((item) => item.page !== "home" && item.page !== "events" && item.page !== "menu").map((item) => ({ page: item.page }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params;
  const item = getNavigationItem(page);
  if (!hasLocale(routing.locales, locale) || !item) notFound();
  const t = await getTranslations({ locale, namespace: "Navigation" });
  // These destination shells are deliberately excluded from indexing until their real content is added.
  return { title: t(item.key) + " | Dörtnal", robots: { index: false, follow: true } };
}

export default async function DestinationPage({ params }: Props) {
  const { locale, page } = await params;
  const item = getNavigationItem(page);
  if (!hasLocale(routing.locales, locale) || !item) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Navigation");
  return (
    <main className="destination-page">
      <SiteHeader />
      <div className="destination-content">
        <h1>{t(item.key)}</h1>
        <Link href="/">{t("home")}</Link>
      </div>
    </main>
  );
}
