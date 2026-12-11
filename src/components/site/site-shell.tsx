import Image from "@/components/site/static-image";
import type { ReactNode } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { PreloadBodyFonts } from "@/app/preload-body-fonts";
import { Link } from "@/i18n/navigation";
import { siteContact } from "@/lib/site-contact";
import { navigationItems } from "@/lib/navigation";
import { legalDocuments } from "@/lib/legal";
import { ContactIcons } from "./contact-icons";
import { OpeningHoursPopover } from "./opening-hours-popover";
import { SiteHeader } from "./site-header";
import styles from "./site-shell.module.css";

export async function SiteShell({ children, contentId, mainClassName }: {
  children: ReactNode;
  contentId: string;
  mainClassName?: string;
}) {
  const t = await getTranslations("Homepage");

  return <div className={styles.page} id="page-top">
    <PreloadBodyFonts weights={[500]} />
    <IllustrationFilters />
    <a href={`#${contentId}`} className={styles.skipLink}>{t("skipLink")}</a>
    <ShellHeader />
    <main id={contentId} className={mainClassName}>{children}</main>
    <ShellFooter />
  </div>;
}

export function SiteFrame({ children }: { children: ReactNode }) {
  return <div className={styles.frame}>
    <SiteContent>{children}</SiteContent>
    <div className={styles.frameFoot} aria-hidden="true" />
  </div>;
}

export function SiteContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `${styles.contentWidth} ${className}` : styles.contentWidth}>{children}</div>;
}

function IllustrationFilters() {
  return <svg className={styles.illustrationFilters} width="0" height="0" aria-hidden="true">
      <defs>
        <filter id="dortnal-illustration-ink" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood floodColor="var(--ink)" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
        <filter id="dortnal-illustration-palette" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Black artwork becomes ink. White silhouettes become paper without losing overlaps. */}
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 0 1" result="inkSignal" />
          <feComposite in="inkSignal" in2="SourceAlpha" operator="in" result="inkCoverage" />
          <feComposite in="SourceAlpha" in2="inkCoverage" operator="arithmetic" k2={1} k3={-1} result="paperCoverage" />
          <feFlood floodColor="var(--ink)" result="ink" />
          <feComposite in="ink" in2="inkCoverage" operator="in" result="inkArt" />
          <feFlood floodColor="var(--surface-content)" result="paper" />
          <feComposite in="paper" in2="paperCoverage" operator="in" result="paperArt" />
          <feComposite in="inkArt" in2="paperArt" operator="arithmetic" k2={1} k3={1} />
        </filter>
      </defs>
    </svg>;
}

async function ShellHeader() {
  const [t, nav] = await Promise.all([getTranslations("Homepage"), getTranslations("Navigation")]);
  return <>
    <div className={styles.masthead}>
      <SiteHeader />
      <nav className={styles.quickNav} aria-label={t("quickNavigation")}>
        <Link prefetch={false} href="/events">{nav("events")}</Link>
        <Link prefetch={false} href="/menu">{nav("menu")}</Link>
        <Link prefetch={false} href="/reservations">{nav("reservation")}</Link>
      </nav>
    </div>

    <div className={styles.skyline} aria-hidden="true">
      <Image src="/assets/illustrations/dortnal-sahne-collage.svg" width={1440} height={330} alt="" unoptimized preload />
    </div>
  </>;
}

async function ShellFooter() {
  const [footer, nav, brand, locale] = await Promise.all([
    getTranslations("Footer"), getTranslations("Navigation"), getTranslations("Brand"), getLocale(),
  ]);
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date());
  const clock = new Intl.DateTimeFormat(locale, {
    hour: locale === "en" ? "numeric" : "2-digit",
    minute: "2-digit",
    hourCycle: locale === "en" ? "h12" : "h23",
    timeZone: "UTC",
  });
  const displayTime = (time: string) => clock.format(new Date(`2000-01-01T${time}:00Z`));
  const hoursList = (schedule: typeof siteContact.openingHours | typeof siteContact.dinnerHours) => (
    <dl>
      {schedule.map(({ day, opens, closes }) => (
        <div key={day}>
          <dt>{footer(`weekdays.${day}`)}</dt>
          <dd>{opens && closes ? <>
            <time dateTime={opens}>{displayTime(opens)}</time>–<time dateTime={closes}>{displayTime(closes)}</time>
          </> : footer("closed")}</dd>
        </div>
      ))}
    </dl>
  );

  return <footer className={styles.footer} aria-label={footer("label")}>
      <section className={styles.footerVisit} aria-labelledby="visit-heading">
        <SiteContent className={styles.footerVisitContent}>
          <div className={styles.footerInvitation}>
            <h2 id="visit-heading">{footer("invitation")}</h2>
            <div className={styles.footerBooking}>
              <Link prefetch={false} href="/reservations" className={styles.footerReserve}>
                {nav("reservation")} <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
              <a className={styles.phone} href={siteContact.telephone}>{siteContact.phone}</a>
            </div>
            <address className={styles.footerAddress}>
              <div>
                {siteContact.address.street}, {siteContact.address.locality}
                <a href={siteContact.map} target="_blank" rel="noopener noreferrer">
                  {footer("directions")} <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </div>
            </address>
            <OpeningHoursPopover label={footer("openingHours")}>
              {hoursList(siteContact.openingHours)}
              <details className={styles.dinnerHours}>
                <summary>{footer("dinnerHours")}</summary>
                {hoursList(siteContact.dinnerHours)}
              </details>
            </OpeningHoursPopover>
          </div>
          <Image className={styles.footerStorefront} src="/assets/illustrations/dortnal-corner.png"
            alt="" width={1086} height={1448} loading="lazy"
            sizes="auto, (width > 1920px) 870px, (width < 1024px) min(500px, 90vw), min(680px, 51vw)" />
        </SiteContent>
      </section>
      <SiteContent className={styles.footerDirectory}>
        <div className={styles.footerBrand}>
          <Link prefetch={false} href="/" className={styles.footerLogo} aria-label={brand("homeLabel")}>
            <Image src="/assets/logos/logo.png" alt={brand("logoAlt")} width={2758} height={617} sizes="(max-width: 719px) 220px, 320px" />
          </Link>
          <p lang="en">Gastropub &amp; Entertainment</p>
        </div>
        <nav aria-label={footer("navigation")} className={styles.footerNav}>
          <h2>{footer("explore")}</h2>
          <ul>{navigationItems.filter(item => item.key !== "home").map(item =>
            <li key={item.key}><Link prefetch={false} href={item.href}>{nav(item.key)}</Link></li>
          )}</ul>
        </nav>
        <section aria-labelledby="footer-contact-heading">
          <h2 id="footer-contact-heading">{nav("contact")}</h2>
          <ContactIcons className={styles.footerContact} whatsappLabel={footer("whatsapp")} />
        </section>
      </SiteContent>
      <SiteContent className={styles.footerBottom}><p>© {year} Dörtnal. {footer("rights")}</p><nav aria-label={footer("legalNavigation")}>{legalDocuments.map(document => <Link prefetch={false} key={document.key} href={document.href}>{footer(document.key)}</Link>)}</nav><a href="#page-top">{footer("backToTop")}<ArrowUp size={16} aria-hidden="true" /></a></SiteContent>
    </footer>;
}
