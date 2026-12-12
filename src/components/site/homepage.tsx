import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import videoPosters from "@/generated/video-posters.json";
import { publicHeroMedia } from "@/lib/hero/repository";
import { SiteFrame, SiteShell } from "./site-shell";
import { HeroVideo } from "./hero-video";
import { UpcomingEventsCarousel } from "./upcoming-events-carousel";
import { Courtyard } from "./courtyard";
import styles from "./homepage.module.css";

const signatures = ["longNights", "filmTherapy", "karaoke", "longTable"] as const;

export async function Homepage({ locale }: { locale: string }) {
  const [home, t, restaurant, manifesto, stage, nav, brand, hero] = await Promise.all([
    getTranslations("Home"), getTranslations("Homepage"), getTranslations("Restaurant"),
    getTranslations("Manifesto"), getTranslations("Stage"), getTranslations("Navigation"),
    getTranslations("Brand"),
    publicHeroMedia().catch(() => null),
  ]);

  return <SiteShell contentId="homepage-content">
    <SiteFrame>
      <section className={styles.intro} aria-labelledby="homepage-heading">
        <h1 id="homepage-heading">
          {t("heading")}
        </h1>
      </section>

      <section className={styles.heroMedia} aria-label={brand("logoAlt")}>
        {hero?.mediaKind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="hero-video" src={hero.mediaUrl} alt={hero.label || brand("logoAlt")} />
        ) : hero?.mediaKind === "video" ? (
          <HeroVideo poster={null} src={hero.mediaUrl} />
        ) : (
          <HeroVideo poster={videoPosters["/assets/videos/uploaded_9626afe00e48df736d796465.mp4"]}
            src="/assets/videos/homepage-hero-v1.mp4" mobileSrc="/assets/videos/homepage-hero-mobile-v1.mp4" />
        )}
      </section>

      <UpcomingEventsCarousel locale={locale} fullBleed={false} />

      <section className={styles.editorialRow} aria-labelledby="manifesto-heading">
        <div className={styles.illustration}><Image src="/assets/illustrations/dortnal-footer-collage.svg" alt={t("facadeAlt")} width={1535} height={1020} unoptimized /></div>
        <div className={styles.editorialCopy}>
          <h2 id="manifesto-heading">{manifesto("eyebrow")}</h2>
          <p>{manifesto("heading")}</p><p>{manifesto("description")}</p>
          <Link prefetch={false} href="/our-story" className={styles.textLink}>{nav("story")}</Link>
        </div>
      </section>

      <section className={[styles.editorialRow, styles.reverse].join(" ")} aria-labelledby="restaurant-heading">
        <div className={styles.illustration}><Image src="/assets/illustrations/dortnal-table.svg" alt="" width={1536} height={1024} unoptimized /></div>
        <div className={styles.editorialCopy}>
          <h2 id="restaurant-heading">{t("restaurantHeading")}</h2>
          <p>{restaurant("description")}</p>
          <div className={styles.inlineLinks}><Link prefetch={false} href="/restaurant" className={styles.textLink}>{nav("restaurant")}</Link><Link prefetch={false} href="/menu" className={styles.textLink}>{nav("menu")}</Link></div>
        </div>
      </section>

      <section className={styles.editorialRow} aria-labelledby="stage-heading">
        <div className={styles.illustration}>
          <Image src="/assets/illustrations/dortnal-sahne-karaoke.svg" alt={t("stageDrawingAlt")} width={1536} height={1024} unoptimized />
        </div>
        <div className={styles.editorialCopy}>
          <h2 id="stage-heading">{stage("eyebrow")}</h2><p>{stage("heading")}</p>
          <ul className={styles.signatureList}>
            {signatures.map(key => (
              <li key={key}>
                <span>{stage(`events.${key}.description`)}</span>
                {key === "longNights" && <span>{stage("events.longNights.host")}</span>}
                <Link prefetch={false} href="/events">{stage(`events.${key}.name`)}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={[styles.editorialRow, styles.reverse].join(" ")} aria-labelledby="welcome-heading">
        <div className={styles.illustration}>
          <Image className={styles.paperIllustration} src="/assets/illustrations/dortnal-table-toast-light.svg" alt={t("toastDrawingAlt")} width={1536} height={1024} unoptimized />
        </div>
        <div className={styles.editorialCopy}>
          <h2 id="welcome-heading">{home("reservationButton")}</h2><p>{home("description")}</p>
          <Link prefetch={false} href="/reservations" className={styles.textLink}>{home("reservationButton")}</Link>
        </div>
      </section>
    </SiteFrame>

    <Courtyard />
  </SiteShell>;
}
