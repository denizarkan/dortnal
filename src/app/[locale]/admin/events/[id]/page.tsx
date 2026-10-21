import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { EventForm } from "@/components/admin/event-form";
import { requireAdminPage } from "@/lib/admin/page-access";
import { adminEvents } from "@/lib/events/repository";
export default async function EditEventPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const { mode } = await requireAdminPage(locale);
  const event = (await adminEvents()).find(item => item.id === id);
  if (!event) notFound();
  return <AdminShell locale={locale} mode={mode}><EventForm locale={locale} event={event} mode={mode} /></AdminShell>;
}
