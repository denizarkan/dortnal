import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import tr from "@/i18n/locales/tr.json";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: "tr", namespace: "Admin" });
  return { title: `Dörtnal · ${t("panel")}`, robots: { index: false, follow: false } };
}
export default function AdminLayout({ children }: { children: ReactNode }) {
  setRequestLocale("tr");
  return <NextIntlClientProvider locale="tr" messages={tr}>{children}</NextIntlClientProvider>;
}
