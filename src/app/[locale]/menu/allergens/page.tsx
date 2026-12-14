import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import { AllergenGuide } from "@/components/site/allergen-guide";
import { publicMetadata } from "@/lib/seo";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Menu" });
  return publicMetadata("/menu/allergens", locale, {
    title: `${t("allergenPageTitle")} | Dörtnal Urla`,
    description: t("allergenPageIntro"),
  });
}

export default async function AllergensPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Menu");

  return (
    <SiteShell contentId="allergens-content">
      <SiteFrame>
        <article className={styles.page} aria-labelledby="allergens-heading">
          <Link href="/menu" className={styles.back}>
            <ArrowLeft size={20} aria-hidden="true" />
            {t("backToMenu")}
          </Link>
          <header className={styles.header}>
            <h1 id="allergens-heading">{t("allergenPageTitle")}</h1>
            <p>{t("allergenPageIntro")}</p>
          </header>
          <AllergenGuide locale={locale} />
        </article>
      </SiteFrame>
    </SiteShell>
  );
}
