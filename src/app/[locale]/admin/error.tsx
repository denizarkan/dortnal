"use client";
import { useTranslations } from "next-intl";
import styles from "@/components/admin/admin.module.css";
export default function AdminErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("Admin");
  return <main className={styles.errorPage}><h2>{t("errorTitle")}</h2><p>{t("errorBody")}</p><button className={styles.primary} onClick={reset}>{t("retry")}</button></main>;
}
