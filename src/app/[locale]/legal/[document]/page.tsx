import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { legalDocuments } from "@/lib/legal";
import { siteContact } from "@/lib/site-contact";
import { SiteFrame, SiteShell } from "@/components/site/site-shell";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string; document: string }> };

export function generateStaticParams() {
  return [...legalDocuments.map(document => ({ document: document.key })), { document: "cookies" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, document } = await params;
  const policy = legalDocuments.find(item => item.key === (document === "cookies" ? "privacy" : document));
  if (!hasLocale(routing.locales, locale) || !policy) notFound();
  const t = await getTranslations({ locale, namespace: "Footer" });
  return { title: `${t(policy.key)} | Dörtnal`, robots: { index: false, follow: true } };
}

export default async function LegalPage({ params }: Props) {
  const { locale, document } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  if (document === "cookies") permanentRedirect(getPathname({ locale, href: "/legal/privacy" }));

  const policy = legalDocuments.find(item => item.key === document);
  if (!policy) notFound();
  setRequestLocale(locale);
  const [t, footer] = await Promise.all([getTranslations("Legal"), getTranslations("Footer")]);

  return (
    <SiteShell contentId="legal-content">
      <SiteFrame>
        <article className={styles.document} aria-labelledby="legal-heading">
          <header className={styles.heading}>
            <h1 id="legal-heading">{footer(policy.key)}</h1>
          </header>
          <div className={styles.readingColumn}>
            {policy.key === "privacy" && (
              <section className={styles.policySection}>
                <h2>{t("privacy.controllerHeading")}</h2>
                <p>{t("privacy.controllerBody", { legalName: siteContact.legalName })}</p>
                <address className={styles.controllerContact}>
                  <span>{siteContact.address.street}, {siteContact.address.locality}</span>
                  <a href={siteContact.telephone}>{siteContact.phone}</a>
                  <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>
                </address>
              </section>
            )}
            {policy.groups.map(group => {
              const Heading = group.title ? "h3" : "h2";
              return (
                <div key={group.id}>
                  {group.title && <h2 className={styles.groupHeading} id={group.id}>{t(group.title)}</h2>}
                  {group.sections.map(section => (
                    <section className={styles.policySection} key={section.heading}>
                      <Heading>{t(section.heading)}</Heading>
                      <p>{t(section.body, { legalName: siteContact.legalName })}</p>
                    </section>
                  ))}
                </div>
              );
            })}
            <section className={styles.policySection}>
              <h2>{t(policy.key === "privacy" ? "privacy.requestsHeading" : "contactHeading")}</h2>
              <p>{t(policy.key === "privacy" ? "privacy.requestsBody" : "contactBody")}</p>
              <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>
            </section>
          </div>
        </article>
      </SiteFrame>
    </SiteShell>
  );
}
