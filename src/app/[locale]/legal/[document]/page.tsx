import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { legalDocuments } from "@/lib/legal";
import { siteContact } from "@/lib/site-contact";
import { SiteHeader } from "@/components/site/site-header";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string; document: string }> };

export function generateStaticParams() {
  return legalDocuments.map(document => ({ document: document.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, document } = await params;
  const policy = legalDocuments.find(item => item.key === document);
  if (!hasLocale(routing.locales, locale) || !policy) notFound();
  const t = await getTranslations({ locale, namespace: "Legal" });
  return { title: `${t(`${policy.key}.title`)} | Dörtnal`, robots: { index: false, follow: true } };
}

export default async function LegalPage({ params }: Props) {
  const { locale, document } = await params;
  const policy = legalDocuments.find(item => item.key === document);
  if (!hasLocale(routing.locales, locale) || !policy) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Legal");
  const footer = await getTranslations("Footer");
  return <main className={styles.page}>
    <SiteHeader />
    <article className={styles.document}>
      <p className={styles.eyebrow}>{t("eyebrow")}</p>
      <h1>{t(`${policy.key}.title`)}</h1>
      <p className={styles.intro}>{t(`${policy.key}.intro`)}</p>
      <aside className={styles.draft} role="note"><strong>{t("draftLabel")}</strong><p>{t("draftNotice")}</p></aside>
      {policy.sections.map(section => <section key={section.heading}><h2>{t(section.heading)}</h2><p>{t(section.body)}</p></section>)}
      <section><h2>{t("contactHeading")}</h2><p>{t("contactBody")}</p><a href={`mailto:${siteContact.email}`}>{siteContact.email}</a></section>
      <nav className={styles.links} aria-label={footer("legalNavigation")}>{legalDocuments.map(item => <Link key={item.key} href={item.href} aria-current={item.key === document ? "page" : undefined}>{footer(item.key)}</Link>)}</nav>
      <Link className={styles.back} href="/">← {t("back")}</Link>
    </article>
  </main>;
}
