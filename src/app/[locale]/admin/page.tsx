import { AdminShell } from "@/components/admin/admin-shell";
import { EventDashboard } from "@/components/admin/event-dashboard";
import { requireAdminPage } from "@/lib/admin/page-access";
import { adminEvents } from "@/lib/events/repository";
export default async function AdminPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { locale } = await params;
  const { mode } = await requireAdminPage(locale);
  const events = await adminEvents();
  return <AdminShell locale={locale} mode={mode}><EventDashboard locale={locale} events={events} now={new Date().toISOString()} saved={(await searchParams).saved === "1"} /></AdminShell>;
}
