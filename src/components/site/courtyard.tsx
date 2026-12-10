import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CourtyardGallery } from "./courtyard-gallery";
import { SiteContent } from "./site-shell";
import styles from "./courtyard.module.css";

const courtyardPhotos = [
  ["dortnal_main_01.jpg", "venuePhotoAlt"],
  ["dortnal_main_19.jpg", "venueTableAlt"],
  ["dortnal_venue_02.png", "venueSingerAlt"],
  ["dortnal_main_02.jpg", "venuePavementAlt"],
  ["dortnal_venue_04.avif", "venueGuestsAtTableAlt"],
  ["dortnal_main_04.jpg", "venueBarWindowAlt"],
  ["dortnal_venue_06.avif", "venueMusicGuestAlt"],
  ["dortnal_main_06.png", "venueGardenAlt"],
  ["dortnal_venue_09.png", "venueFilmScreeningAlt"],
  ["dortnal_main_09.avif", "venueDinnerAlt"],
  ["dortnal_venue_12.jpg", "venueLongTableAlt"],
  ["dortnal_main_12.avif", "venueDrinksAlt"],
  ["dortnal_venue_13.jpg", "venueAudienceAlt"],
] as const;

export async function Courtyard() {
  const [t, footer, nav] = await Promise.all([
    getTranslations("Homepage"),
    getTranslations("Footer"),
    getTranslations("Navigation"),
  ]);

  return (
    <section className={styles.courtyard} aria-labelledby="courtyard-heading">
      <SiteContent className={styles.courtyardLayout}>
        <div className={styles.courtyardCopy}>
          <h2 id="courtyard-heading">{footer("heading")} {footer("headingAccent")}</h2>
          <Link prefetch={false} href="/venue" className={styles.textLink}>{nav("venue")}</Link>
        </div>
        <CourtyardGallery photos={courtyardPhotos.map(([file, key]) => ({ src: `/assets/images/${file}`, alt: t(key) }))} labels={{
          label: t("venueGalleryLabel"),
          previous: t("venueGalleryPrevious"),
          next: t("venueGalleryNext"),
        }} />
      </SiteContent>
    </section>
  );
}
