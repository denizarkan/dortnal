"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowUpRight, CalendarDays, Film, LogOut, UtensilsCrossed } from "lucide-react";
import { signOutAction } from "@/lib/admin/auth-actions";
import { adminUrl } from "@/lib/events/model";
import styles from "./admin.module.css";

export function AdminShell({ children, locale, mode, signedIn = true }: { children: ReactNode; locale: string; mode: string; signedIn?: boolean }) {
  const t = useTranslations("Admin");
  const pathname = usePathname();
  const menuActive = pathname.includes("/admin/menu");
  const heroActive = pathname.includes("/admin/hero");
  const sectionTitle = menuActive ? "menu" : heroActive ? "hero" : "events";
  return <div className={styles.shell}>
    <aside className={styles.sidebar}>
      <Link href={adminUrl(locale)} className={styles.brand} aria-label={t("panel")}>dörtnal<span>{t("panel")}</span></Link>
      <nav aria-label={t("panel")}>
        <Link className={styles.navItem} href={adminUrl(locale)} aria-current={!menuActive && !heroActive ? "page" : undefined}><CalendarDays size={19} />{t("events")}</Link>
        <Link className={styles.navItem} href={adminUrl(locale, "/menu")} aria-current={menuActive ? "page" : undefined}><UtensilsCrossed size={19} />{t("menu")}</Link>
        <Link className={styles.navItem} href={adminUrl(locale, "/hero")} aria-current={heroActive ? "page" : undefined}><Film size={19} />{t("hero")}</Link>
      </nav>
      {mode !== "local" && <div className={styles.sidebarBottom}><span className={styles.connection}><i />{t(mode === "hosted" ? "hosted" : "connectionPending")}</span></div>}
    </aside>
    <div className={styles.workspace}>
      <header className={styles.topbar}>
        <span>{t(sectionTitle)}</span>
        <div className={styles.topActions}>
          <Link href="/" target="_blank" className={styles.textLink}>{t("viewSite")}<ArrowUpRight size={16} /></Link>
          {signedIn && <form action={signOutAction.bind(null, locale)}><button className={styles.iconButton} title={t("signOut")} aria-label={t("signOut")}><LogOut size={18} /></button></form>}
        </div>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  </div>;
}
