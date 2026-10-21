import { getTranslations } from "next-intl/server";
import karaokePhoto from "../../../public/assets/images/dortnal_venue_11.png";
import { StageShowcase } from "./stage-showcase";

const events = [
  { key: "longNights", imageSrc: "/assets/images/dortnal_venue_01.jpg" },
  { key: "filmTherapy", imageSrc: "/assets/images/dortnal_venue_09.png" },
  { key: "karaoke", imageSrc: karaokePhoto.src },
  { key: "longTable", imageSrc: "/assets/images/dortnal_venue_10.jpg" },
] as const;
const genres = ["music", "theatre", "standUp", "conceptNights"] as const;

export async function StageSection() {
  const t = await getTranslations("Stage");

  return (
    <StageShowcase
      eyebrow={t("eyebrow")}
      heading={t("heading")}
      events={events.map(({ key, imageSrc }) => ({
        name: t(`events.${key}.name`),
        description: t(`events.${key}.description`),
        host: key === "longNights" ? t("events.longNights.host") : undefined,
        imageSrc,
      }))}
      genres={genres.map((genre) => t(`genres.${genre}`))}
      genresHeading={t("genresHeading")}
      genresLabel={t("genresLabel")}
    />
  );
}
