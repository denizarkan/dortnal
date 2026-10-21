import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin/admin-shell";
import { LoginForm } from "@/components/admin/login-form";
import { requireAdminPage } from "@/lib/admin/page-access";
import { adminMode } from "@/lib/admin/mode";
import { assertLocalRequest } from "@/lib/admin/access";
import { LOCAL_RECOVERY_COOKIE, validLocalRecovery } from "@/lib/admin/local-store";
export default async function PasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const mode = adminMode();
  if (mode === "local") {
    await assertLocalRequest();
    const token = (await cookies()).get(LOCAL_RECOVERY_COOKIE)?.value ?? "";
    if (!await validLocalRecovery(token)) redirect("/admin/login?expired=1");
  } else if (mode === "hosted") await requireAdminPage(locale);
  else notFound();
  return <AdminShell locale={locale} mode={mode} signedIn={mode === "hosted"}><LoginForm locale={locale} mode={mode} setup={false} changePassword /></AdminShell>;
}
