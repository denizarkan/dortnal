import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MagneticGlowButton } from "@/components/ui/magnetic-glow-button";
import { SiteHeader } from "./site-header";
import { HeroVideo } from "./hero-video";

export async function Hero() {
  const t = await getTranslations("Home");

  return (
    <>
      <SiteHeader revealOnScroll />
      <section className="hero" aria-labelledby="hero-heading">
        <HeroVideo />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-content">
          <h1 id="hero-heading" className="hero-heading">
            {t("heading")}
          </h1>
          <p className="hero-description">{t("description")}</p>
          <div className="hero-actions">
            <MagneticGlowButton asChild className="hero-button" glowColor="var(--button-glow-warm)">
              <Link prefetch={false} href="/reservations">{t("reservationButton")}<ArrowUpRight aria-hidden="true" /></Link>
            </MagneticGlowButton>
            <MagneticGlowButton asChild className="hero-button">
              <Link prefetch={false} href="/events">{t("eventsButton")}<ArrowUpRight aria-hidden="true" /></Link>
            </MagneticGlowButton>
          </div>
        </div>
        <a
          className="hero-instagram"
          href="https://www.instagram.com/dortnalurla/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Dörtnal Instagram"
        >
          <span className="hero-instagram-icon" aria-hidden="true" />
        </a>
      </section>
    </>
  );
}
