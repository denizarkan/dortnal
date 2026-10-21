import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { TextReveal, RevealWords } from "./text-reveal";
import manifestoPhoto from "../../../public/assets/images/dortnal_main_18.jpg";

export async function ManifestoSection() {
  const t = await getTranslations("Manifesto");

  return (
    <section className="manifesto-section" aria-labelledby="manifesto-heading">
      <div className="manifesto-intro">
        <TextReveal className="manifesto-copy">
          <p className="manifesto-eyebrow"><RevealWords text={t("eyebrow")} stagger={45} /></p>
          <h2 id="manifesto-heading"><RevealWords text={t("heading")} delay={110} stagger={45} /></h2>
          <p className="manifesto-description"><RevealWords text={t("description")} delay={450} stagger={18} /></p>
        </TextReveal>
      </div>
      <Image className="manifesto-photo" src={manifestoPhoto} alt={t("imageAlt")} sizes="100vw" />
    </section>
  );
}
