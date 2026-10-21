import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MagneticGlowButton } from "@/components/ui/magnetic-glow-button";
import { getTranslations } from "next-intl/server";
import { RestaurantGallery } from "./restaurant-gallery";
import { TextReveal, RevealWords } from "./text-reveal";

const images = [
  "dortnal_food_01.avif",
  "dortnal_food_04.avif",
  "dortnal_food_05.avif",
  "dortnal_food_08.avif",
  "dortnal_food_09.avif",
];

export async function RestaurantSection() {
  const t = await getTranslations("Restaurant");
  const nav = await getTranslations("Navigation");

  return (
    <section className="restaurant-section" aria-labelledby="restaurant-heading">
      <TextReveal className="restaurant-copy">
        <p className="restaurant-eyebrow"><RevealWords text={t("eyebrow")} stagger={45} /></p>
        <h2 id="restaurant-heading"><RevealWords text={t("heading")} delay={110} stagger={45} /></h2>
        <p className="restaurant-description"><RevealWords text={t("description")} delay={450} stagger={18} /></p>
      </TextReveal>
      <RestaurantGallery
        label={t("galleryLabel")}
        photos={images.map((file, index) => ({
          src: `/assets/images/${file}`,
          alt: t("imageAlt", { number: index + 1 }),
        }))}
      />
      <div className="restaurant-actions">
        <MagneticGlowButton asChild className="restaurant-button">
          <Link prefetch={false} href="/restaurant">{nav("restaurant")}<ArrowUpRight aria-hidden="true" /></Link>
        </MagneticGlowButton>
        <MagneticGlowButton asChild className="restaurant-button">
          <Link prefetch={false} href="/menu">{nav("menu")}<ArrowUpRight aria-hidden="true" /></Link>
        </MagneticGlowButton>
      </div>
    </section>
  );
}
