"use client";

import { useState, type CSSProperties } from "react";
import Image from "@/components/site/static-image";
import { useTranslations } from "next-intl";
import { ChevronsLeftRight } from "lucide-react";
import styles from "./page.module.css";

const imageSizes = "(width > 1920px) 692px, (width < 860px) min(480px, 86vw), min(550px, 36vw)";

export function BeforeAfter() {
  const t = useTranslations("StoryPage");
  const [position, setPosition] = useState(50);

  return (
    <figure className={styles.comparison} style={{ "--split": `${position}%` } as CSSProperties}>
      <div className={styles.beforePhoto}>
        <Image src="/assets/images/dortnal-story-before.jpg" alt={t("beforePhotoAlt")} fill sizes={imageSizes} />
      </div>
      <div className={styles.afterPhoto}>
        <Image src="/assets/images/dortnal-story-after.jpg" alt={t("afterPhotoAlt")} fill sizes={imageSizes} loading="eager" />
      </div>
      <div className={styles.comparisonDivider} aria-hidden="true" />
      <span className={styles.comparisonHandle} aria-hidden="true"><ChevronsLeftRight size={24} /></span>
      <input className={styles.comparisonControl} type="range" min={0} max={100} value={position}
        aria-label={t("comparisonLabel")} aria-valuetext={t("comparisonValue", { before: position, after: 100 - position })}
        onChange={event => setPosition(event.currentTarget.valueAsNumber)} />
    </figure>
  );
}
