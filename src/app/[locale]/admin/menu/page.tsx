import { AdminShell } from "@/components/admin/admin-shell";
import { MenuManager } from "@/components/admin/menu-manager";
import { requireAdminPage } from "@/lib/admin/page-access";
import { adminMenu } from "@/lib/menu/repository";

export default async function AdminMenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { mode } = await requireAdminPage(locale);
  const menu = await adminMenu();
  return <AdminShell locale={locale} mode={mode}><MenuManager initialMenu={menu} /></AdminShell>;
}
