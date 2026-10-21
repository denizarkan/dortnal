import { AdminShell } from "@/components/admin/admin-shell";
import { EventForm } from "@/components/admin/event-form";
import { requireAdminPage } from "@/lib/admin/page-access";
export default async function NewEventPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { mode } = await requireAdminPage(locale);
  return <AdminShell locale={locale} mode={mode}><EventForm locale={locale} mode={mode} /></AdminShell>;
}
