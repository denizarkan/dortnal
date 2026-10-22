import Image from "next/image";
import { Archivo_Black } from "next/font/google";
import { ArrowUp, Instagram, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteContact } from "@/lib/site-contact";
import { navigationItems } from "@/lib/navigation";
import { legalDocuments } from "@/lib/legal";
import { publicEvents } from "@/lib/events/repository";
import { eventText, formatEventDate, upcomingEvents, type Occurrence } from "@/lib/events/model";
import { SiteHeader } from "./site-header";
import { HeroVideo } from "./hero-video";
import { EventPoster } from "./event-poster";
import { RefreshEvents } from "./refresh-events";
import { HomepageCarousel } from "./homepage-carousel";
import styles from "./homepage.module.css";

const homeFont = Archivo_Black({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-home-display", display: "swap" });
const signatures = [
  { key: "longNights", image: "dortnal_venue_01.jpg" },
  { key: "filmTherapy", image: "dortnal_venue_09.png" },
  { key: "karaoke", image: "dortnal_venue_11.png" },
  { key: "longTable", image: "dortnal_venue_10.jpg" },
] as const;

async function HomepageProgramme({ locale }: { locale: string }) {
  const t = await getTranslations("Events");
  const ui = await getTranslations("Homepage");
  let occurrences: Occurrence[] = [];
  let failed = false;
  try { occurrences = upcomingEvents(await publicEvents(), new Date(), 8); }
  catch { failed = true; }

  return <section id="programme" className={styles.programme} aria-labelledby="programme-heading">
    <RefreshEvents />
    <Image className={styles.programmeLights} src="/assets/illustrations/dortnal-lights-v2.png" width={2172} height={724} alt="" aria-hidden="true" sizes="70vw" />
    <HomepageCarousel label={t("title")} previousLabel={ui("previousEvents")} nextLabel={ui("nextEvents")}
      heading={<h2 id="programme-heading">{t("title")}</h2>}
      action={<Link prefetch={false} href="/events" className={styles.textLink}>{t("all")}</Link>}>
      {occurrences.map(({ event, start }) => {
        const text = eventText(event);
        const cover = "/assets/images/" + (signatures.find(item => item.key === event.eventType)?.image ?? "dortnal_venue_01.jpg");
        return <article key={event.id + start} className={styles.event} lang="tr">
          <Link prefetch={false} href="/events" className={styles.eventLink}>
            <div className={styles.eventMedia}>
              <EventPoster src={event.posterUrl} alt={text.alt} fallbackPoster={cover} thumbnail />
              {event.weekly && <span className={styles.eventBadge}>{t("weekly")}</span>}
            </div>
            <div className={styles.eventCopy}>
              <time dateTime={start}>{formatEventDate(start, locale)}<span> · {event.startTime}</span></time>
              <h3>{text.title}</h3>
            </div>
          </Link>
        </article>;
      })}
    </HomepageCarousel>
    {!occurrences.length && <p className={styles.empty}>{t(failed ? "unavailable" : "empty")}</p>}
  </section>;
}

export async function Homepage({ locale }: { locale: string }) {
  const [home, t, restaurant, manifesto, stage, nav, footer, brand] = await Promise.all([
    getTranslations("Home"), getTranslations("Homepage"), getTranslations("Restaurant"),
    getTranslations("Manifesto"), getTranslations("Stage"), getTranslations("Navigation"),
    getTranslations("Footer"), getTranslations("Brand"),
  ]);
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date());

  return <div className={[homeFont.variable, styles.page].join(" ")} id="page-top">
    <a href="#homepage-content" className={styles.skipLink}>{t("skipLink")}</a>
    <div className={styles.masthead}>
      <SiteHeader />
      <nav className={styles.quickNav} aria-label={t("quickNavigation")}>
        <Link prefetch={false} href="/events">{nav("events")}</Link>
        <Link prefetch={false} href="/venue">{nav("venue")}</Link>
        <Link prefetch={false} href="/reservations">{nav("reservation")}</Link>
      </nav>
    </div>

    <div className={styles.skyline} aria-hidden="true">
      <Image src="/assets/illustrations/dortnal-panorama-v2.png" width={2172} height={724} alt="" sizes="100vw" preload />
    </div>

    <main id="homepage-content">
      <div className={styles.frame}>
        <section className={styles.intro} aria-labelledby="homepage-heading">
          <p className={styles.introLead}>{t("headingLead")}</p>
          <h1 id="homepage-heading"><span>{t("headingLineOne")}</span>{" "}<span>{t("headingLineTwo")}</span>{" "}<span>{t("headingLineThree")}</span></h1>
        </section>

        <section className={styles.heroMedia} aria-label={brand("logoAlt")}>
          <HeroVideo poster={null} autoPlay />
        </section>

        <HomepageProgramme locale={locale} />

        <section className={styles.editorialRow} aria-labelledby="manifesto-heading">
          <div className={styles.illustration}><Image src="/assets/illustrations/dortnal-facade.png" alt={t("facadeAlt")} width={1536} height={1024} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div className={styles.editorialCopy}>
            <h2 id="manifesto-heading">{manifesto("eyebrow")}</h2>
            <p>{manifesto("heading")}</p><p>{manifesto("description")}</p>
            <Link prefetch={false} href="/our-story" className={styles.textLink}>{nav("story")}</Link>
          </div>
        </section>

        <section className={[styles.editorialRow, styles.reverse].join(" ")} aria-labelledby="restaurant-heading">
          <div className={styles.illustration}><Image src="/assets/illustrations/dortnal-table.png" alt="" aria-hidden="true" width={1536} height={1024} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div className={styles.editorialCopy}>
            <h2 id="restaurant-heading">{restaurant("heading")}</h2>
            <p>{restaurant("description")}</p>
            <div className={styles.inlineLinks}><Link prefetch={false} href="/restaurant" className={styles.textLink}>{nav("restaurant")}</Link><Link prefetch={false} href="/menu" className={styles.textLink}>{nav("menu")}</Link></div>
          </div>
        </section>

        <section className={styles.editorialRow} aria-labelledby="stage-heading">
          <div className={styles.illustration}><Image src="/assets/illustrations/dortnal-stage-v2.png" alt={stage("imageAlt")} width={1536} height={1024} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div className={styles.editorialCopy}>
            <h2 id="stage-heading">{stage("eyebrow")}</h2><p>{stage("heading")}</p>
            <ul className={styles.signatureList}>{signatures.map(({ key }) => <li key={key}><Link prefetch={false} href="/events">{stage(`events.${key}.name`)}</Link><span>{stage(`events.${key}.description`)}</span>{key === "longNights" && <span>{stage("events.longNights.host")}</span>}</li>)}</ul>
            <p className={styles.genres} aria-label={stage("genresLabel")}>{(["music", "theatre", "standUp", "conceptNights"] as const).map(key => <span key={key}>{stage(`genres.${key}`)}</span>)}</p>
            <Link prefetch={false} href="/events" className={styles.textLink}>{home("eventsButton")}</Link>
          </div>
        </section>

        <section className={[styles.editorialRow, styles.reverse].join(" ")} aria-labelledby="welcome-heading">
          <div className={styles.photoPanel}><Image src="/assets/images/dortnal_food_08.avif" alt={restaurant("imageAlt", { number: 3 })} width={1280} height={960} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div className={styles.editorialCopy}>
            <h2 id="welcome-heading">{home("reservationButton")}</h2><p>{home("description")}</p>
            <Link prefetch={false} href="/reservations" className={styles.textLink}>{home("reservationButton")}</Link>
          </div>
        </section>
        <div className={styles.frameFoot} aria-hidden="true" />
      </div>

      <section className={styles.courtyard} aria-labelledby="courtyard-heading">
        <Image className={styles.courtyardLights} src="/assets/illustrations/dortnal-lights-v2.png" width={2172} height={724} alt="" aria-hidden="true" sizes="100vw" />
        <div className={styles.courtyardCopy}><h2 id="courtyard-heading">{footer("contact")}</h2><p>{footer("tagline")}</p><p>{brand("location")}</p><Link prefetch={false} href="/venue" className={styles.textLink}>{nav("venue")}</Link></div>
        <Image className={styles.courtyardDrawing} src="/assets/illustrations/dortnal-facade.png" alt="" aria-hidden="true" width={1536} height={1024} sizes="(max-width: 760px) 95vw, 58vw" />
      </section>

      <section className={styles.visit} aria-labelledby="visit-heading">
        <div><h2 id="visit-heading">{footer("heading")} {footer("headingAccent")}</h2><p>{manifesto("heading")}</p></div>
        <div className={styles.visitDetails}>
          <h3>{nav("contact")}</h3><address>{siteContact.address.street}<br />{siteContact.address.locality}</address>
          <a href={siteContact.map} target="_blank" rel="noopener noreferrer" className={styles.textLink}>{footer("directions")}</a>
          <h3>{nav("reservation")}</h3><p>{footer("callLabel")}</p>
          <a className={styles.phone} href={siteContact.telephone}>{siteContact.phone}</a>
          <a href={siteContact.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.textLink}>{footer("whatsapp")}</a>
        </div>
      </section>
    </main>

    <footer className={styles.footer} aria-label={footer("label")}>
      <Link prefetch={false} href="/" className={styles.footerLogo} aria-label={brand("homeLabel")}><Image src="/assets/logos/logo.png" alt={brand("logoAlt")} width={2758} height={617} sizes="180px" /></Link>
      <p className={styles.footerTagline}>{footer("tagline")}</p>
      <nav aria-label={footer("navigation")} className={styles.footerNav}>{navigationItems.filter(item => item.key !== "home").map(item => <Link prefetch={false} key={item.key} href={item.href}>{nav(item.key)}</Link>)}</nav>
      <div className={styles.footerContact}><a href={siteContact.instagram} target="_blank" rel="noopener noreferrer" aria-label={siteContact.instagramHandle}><Instagram size={23} aria-hidden="true" /></a><a href={"mailto:" + siteContact.email} aria-label={siteContact.email}><Mail size={23} aria-hidden="true" /></a><a href={siteContact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={footer("whatsapp")}><Image src="/assets/logos/whatsapp.svg" alt="" width={23} height={23} /></a></div>
      <div className={styles.footerBottom}><p>© {year} Dörtnal. {footer("rights")}</p><nav aria-label={footer("legalNavigation")}>{legalDocuments.map(document => <Link prefetch={false} key={document.key} href={document.href}>{footer(document.key)}</Link>)}</nav><a href="#page-top">{footer("backToTop")}<ArrowUp size={16} aria-hidden="true" /></a></div>
    </footer>
  </div>;
}
