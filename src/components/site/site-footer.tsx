import Image from "next/image";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Link } from "@/i18n/navigation";
import { navigationItems } from "@/lib/navigation";
import { legalDocuments } from "@/lib/legal";
import { siteContact } from "@/lib/site-contact";
import styles from "./site-footer.module.css";

export async function SiteFooter() {
  await connection();
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Navigation");
  const brand = await getTranslations("Brand");
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date());
  return <footer className={styles.footer} aria-label={t("label")}>
    <div className={styles.inner}>
      <div className={styles.invitation}>
        <div><h2 className={styles.heading}>{t("heading")} {t("headingAccent")}</h2></div>
        <div className={styles.callBlock}>
          <p className={styles.callLabel}>{t("callLabel")}</p>
          <div className={styles.phoneRow}>
            <a href={siteContact.whatsapp} className={styles.phoneIcon} aria-label={t("whatsapp")} target="_blank" rel="noopener noreferrer"><Image src="/assets/logos/whatsapp.svg" width={28} height={28} alt="" aria-hidden="true" /></a>
            <a href={siteContact.telephone} className={styles.phone}>{siteContact.phone}</a>
          </div>
          <div className={styles.contactLinks}>
            <a href={siteContact.instagram} className={styles.social} target="_blank" rel="noopener noreferrer"><Image src="/assets/logos/instagram.svg" className={styles.instagramIcon} width={28} height={28} alt="" aria-hidden="true" /><span>{siteContact.instagramHandle}</span></a>
            <a className={styles.email} href={`mailto:${siteContact.email}`}><Mail className={styles.emailIcon} size={28} strokeWidth={1.5} aria-hidden="true" /><span>{siteContact.email}</span></a>
          </div>
        </div>
      </div>
      <div className={styles.details}>
        <div className={styles.identity}>
          <div className={styles.brandLockup}>
            <Link prefetch={false} href="/" className={styles.logo} aria-label={brand("homeLabel")}><Image src="/assets/logos/logo.png" alt={brand("logoAlt")} width={2758} height={617} sizes="(max-width: 640px) 250px, 300px" /></Link>
            <p className={styles.tagline}>{t("tagline")}</p>
          </div>
        </div>
        <nav className={styles.navigation} aria-label={t("navigation")}>
          <p className={styles.columnTitle}>{t("explore")}</p>
          <ul>{navigationItems.map(item => <li key={item.key}><Link prefetch={false} href={item.href} aria-current={item.key === "home" ? "page" : undefined}>{nav(item.key)}</Link></li>)}</ul>
        </nav>
        <div className={styles.contact}>
          <p className={styles.columnTitle}>{t("contact")}</p>
          <address><a href={siteContact.map} target="_blank" rel="noopener noreferrer">{siteContact.address.street} {siteContact.address.locality}</a></address>
          <a href={siteContact.map} className={styles.directions} target="_blank" rel="noopener noreferrer">{t("directions")}<ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
      <div className={styles.bottom}>
        <p className={styles.copyright}>© {year} Dörtnal. {t("rights")}</p>
        <nav className={styles.legal} aria-label={t("legalNavigation")}>{legalDocuments.map(document => <Link prefetch={false} key={document.key} href={document.href}>{t(document.key)}</Link>)}</nav>
        <a href="#page-top" className={styles.topLink}>{t("backToTop")}<ArrowUp size={15} aria-hidden="true" /></a>
      </div>
    </div>
  </footer>;
}
