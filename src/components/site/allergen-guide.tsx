import Image from "next/image";
import { ALLERGEN_BY_CODE, ALLERGEN_LIST, ALLERGEN_SECTIONS } from "@/lib/menu/allergens";
import styles from "./allergen-guide.module.css";

export function AllergenGuide({
  locale,
  headingLevel = "h2",
}: {
  locale: string;
  headingLevel?: "h2" | "h3";
}) {
  const isEn = locale === "en";
  const Heading = headingLevel;

  return (
    <div className={styles.guide}>
      <section className={styles.legend} aria-labelledby="allergen-legend-heading">
        <Heading id="allergen-legend-heading" className={styles.sectionHeading}>
          {isEn ? "The 14 Major Allergens" : "En Önemli 14 Alerjen"}
        </Heading>
        <ol className={styles.legendGrid}>
          {ALLERGEN_LIST.map(entry => (
            <li key={entry.code} className={styles.legendItem}>
              <span className={styles.codeBadge} aria-hidden="true">{entry.code}</span>
              <span className={styles.legendPhoto}>
                <Image
                  src={entry.image}
                  alt={isEn ? entry.shortEn : entry.shortTr}
                  fill
                  sizes="(max-width: 650px) 44vw, 180px"
                />
              </span>
              <span className={styles.legendLabel}>{isEn ? entry.en : entry.tr}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.sections}>
        {ALLERGEN_SECTIONS.map(section => (
          <section key={section.id} className={styles.section} aria-labelledby={`allergen-section-${section.id}`}>
            <Heading id={`allergen-section-${section.id}`} className={styles.sectionHeading}>
              {isEn ? section.titleEn : section.titleTr}
            </Heading>
            {(isEn ? section.noteEn : section.noteTr) && (
              <p className={styles.sectionNote}>{isEn ? section.noteEn : section.noteTr}</p>
            )}
            <ul className={styles.itemList}>
              {section.items.map(item => (
                <li key={`${section.id}-${item.nameTr}`} className={styles.itemRow}>
                  <div className={styles.itemMain}>
                    <span className={styles.itemName} lang={isEn && item.nameEn ? "en" : "tr"}>
                      {isEn && item.nameEn ? item.nameEn : item.nameTr}
                    </span>
                    <span className={styles.itemCalories}>
                      {isEn && item.caloriesEn ? item.caloriesEn : item.caloriesTr}
                    </span>
                  </div>
                  <div className={styles.itemAllergens}>
                    {item.allergens.length > 0 ? (
                      item.allergens.map(code => {
                        const def = ALLERGEN_BY_CODE.get(code)!;
                        return (
                          <span
                            key={code}
                            className={styles.allergenChip}
                            title={`${code} — ${isEn ? def.en : def.tr}`}
                          >
                            <strong>{code}</strong>
                            <span>{isEn ? def.shortEn : def.shortTr}</span>
                          </span>
                        );
                      })
                    ) : (
                      <span className={styles.noAllergen}>
                        {isEn ? "No listed allergens" : "Alerjen: Yok"}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside className={styles.callout}>
        <p className={styles.calloutLead}>
          {isEn
            ? "Your health takes centre stage! If you have a specific food allergy or sensitivity not listed here, please consult your server before ordering."
            : "Sağlığınız bizim için başrolde! Listede yer almayan özel bir gıda alerjiniz veya hassasiyetiniz bulunuyorsa, sipariş vermeden önce lütfen garsonunuza danışınız."}
        </p>
        <ul className={styles.calloutList}>
          <li>
            {isEn
              ? "No pork or pork derivatives are used in any of our products."
              : "Hiçbir ürünümüzde domuz eti ve türevleri kullanılmamaktadır."}
          </li>
          <li>
            {isEn
              ? "Alcohol cannot be sold or served to anyone under 18."
              : "18 yaşından küçüklere alkollü içki satışı yapılamaz."}
          </li>
        </ul>
      </aside>
    </div>
  );
}
