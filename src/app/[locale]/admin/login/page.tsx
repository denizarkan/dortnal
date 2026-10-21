import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { LoginForm } from "@/components/admin/login-form";
import { adminMode } from "@/lib/admin/mode";
import { assertLocalRequest, requireAdmin } from "@/lib/admin/access";
import { readLocalStore } from "@/lib/admin/local-store";
import { adminUrl } from "@/lib/events/model";
export default async function LoginPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ expired?: string; reset?: string }> }) {
  const { locale } = await params;
  const mode = adminMode();
  if (mode === "local") await assertLocalRequest();
  let signedIn = false;
  try { await requireAdmin(); signedIn = true; } catch { /* Sign-in form handles unavailable sessions. */ }
  const owner = mode === "local" ? (await readLocalStore()).owner : undefined;
  const attachEmail = mode === "local" && !!owner && !owner.email;
  if (signedIn && !attachEmail) redirect(adminUrl(locale));
  const setup = mode === "local" && !owner;
  const query = await searchParams;
  return <AdminShell locale={locale} mode={mode} signedIn={false}><LoginForm locale={locale} mode={mode} setup={setup} attachEmail={attachEmail} expired={query.expired === "1"} passwordChanged={query.reset === "1"} /></AdminShell>;
}
