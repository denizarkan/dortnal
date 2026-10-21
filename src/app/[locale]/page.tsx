import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Hero } from "@/components/site/hero";
import { ManifestoSection } from "@/components/site/manifesto-section";
import { RestaurantSection } from "@/components/site/restaurant-section";
import { StageSection } from "@/components/site/stage-section";
import { UpcomingEvents } from "@/components/site/upcoming-events";
import { ParallaxImage } from "@/components/site/parallax-image";
import { SiteFooter } from "@/components/site/site-footer";
import parallaxPhoto from "../../../public/assets/images/dortnal_main_19.jpg";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return { title: t("title"), description: t("description") };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const restaurant = await getTranslations("Restaurant");
  return (
    <>
      <main id="page-top">
        <Hero />
        <ManifestoSection />
        <RestaurantSection />
        <ParallaxImage src={parallaxPhoto} alt={restaurant("parallaxImageAlt")} objectPosition="50% 65%" subjectBounds={{ top: .48, bottom: .79 }} />
        <StageSection />
        <UpcomingEvents homepage />
      </main>
      <SiteFooter />
    </>
  );
}
