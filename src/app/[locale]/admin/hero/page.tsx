import { AdminShell } from "@/components/admin/admin-shell";
import { HeroManager } from "@/components/admin/hero-manager";
import { requireAdminPage } from "@/lib/admin/page-access";
import { adminHeroMedia } from "@/lib/hero/repository";

export default async function AdminHeroPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { mode } = await requireAdminPage(locale);
  const items = await adminHeroMedia();
  return (
    <AdminShell locale={locale} mode={mode}>
      <HeroManager initialItems={items} />
    </AdminShell>
  );
}
