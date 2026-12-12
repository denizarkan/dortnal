"use server";
import { z } from "zod";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../auth/server";
import { adminMode } from "./mode";
import { assertLocalRequest, LOCAL_COOKIE, requireAdmin } from "./access";
import { changeLocalStore, localSignIn, sessionHash, requestLocalPasswordReset, resetLocalPassword, LOCAL_RECOVERY_COOKIE } from "./local-store";
import { adminEmailSchema, localRecoveryConfig } from "./email";
import { adminUrl } from "../events/model";
const ALLOWED_HOSTED_HOSTS = new Set(["www.dortnalurla.com", "dortnalurla.com", "dortnal.dortnalurla.workers.dev"]);
async function hostedOrigin() {
  const host = (await headers()).get("host")?.toLowerCase().split(":")[0];
  if (host && ALLOWED_HOSTED_HOSTS.has(host)) return `https://${host}`;
  return z.url().parse(process.env.NEXT_PUBLIC_SITE_URL);
}
export type AuthState = { error?: "invalid" | "signinFailed" | "connection" | "passwordMismatch" | "recoveryUnavailable" | "expired"; sent?: boolean };
export async function signInAction(locale: string, _state: AuthState, data: FormData): Promise<AuthState> {
  if (locale !== "tr" && locale !== "en") return { error: "invalid" };
  const password = data.get("password");
  if (typeof password !== "string" || password.length < 1 || password.length > 128) return { error: "invalid" };
  const email = adminEmailSchema.safeParse(data.get("email"));
  if (!email.success) return { error: "invalid" };
  try {
    const mode = adminMode();
    if (mode === "local") {
      await assertLocalRequest();
      const setup = data.get("setup") === "yes";
      if (setup && password.length < 10) return { error: "invalid" };
      if (setup && password !== data.get("confirm")) return { error: "passwordMismatch" };
      const token = await localSignIn(password, setup, email.data);
      if (!token) return { error: "signinFailed" };
      (await cookies()).set(LOCAL_COOKIE, token, { httpOnly: true, sameSite: "strict", secure: false, path: "/", maxAge: 8 * 3600 });
    } else if (mode === "hosted") {
      const client = await createClient();
      const { error } = await client.auth.signInWithPassword({ email: email.data, password });
      if (error) return { error: "signinFailed" };
      try { await requireAdmin(); } catch { await client.auth.signOut(); return { error: "signinFailed" }; }
    } else return { error: "connection" };
  } catch { return { error: "connection" }; }
  revalidatePath("/[locale]/admin", "layout");
  redirect(adminUrl(locale));
}
export async function signOutAction(locale: string) {
  if (locale !== "tr" && locale !== "en") return;
  if (adminMode() === "local") {
    await assertLocalRequest();
    const jar = await cookies();
    const token = jar.get(LOCAL_COOKIE)?.value;
    if (token) await changeLocalStore(store => { if (store.owner) store.owner.sessions = store.owner.sessions.filter(session => session.hash !== sessionHash(token)); });
    jar.delete(LOCAL_COOKIE);
    jar.set(LOCAL_RECOVERY_COOKIE, "", { path: "/admin", maxAge: 0 });
  } else if (adminMode() === "hosted") { await (await createClient()).auth.signOut(); }
  redirect(adminUrl(locale, "/login"));
}
export async function resetPasswordAction(locale: string, _state: AuthState, data: FormData): Promise<AuthState> {
  if (locale !== "tr" && locale !== "en") return { error: "invalid" };
  const email = adminEmailSchema.safeParse(data.get("email"));
  if (!email.success) return { error: "invalid" };
  try {
    if (adminMode() === "local") {
      await assertLocalRequest();
      try { localRecoveryConfig(); } catch { return { error: "recoveryUnavailable" }; }
      await requestLocalPasswordReset(email.data);
      return { sent: true };
    }
    if (adminMode() !== "hosted") return { error: "connection" };
    const origin = await hostedOrigin();
    const callback = new URL("/auth/confirm", origin);
    callback.searchParams.set("locale", locale);
    const { error } = await (await createClient()).auth.resetPasswordForEmail(email.data, { redirectTo: callback.href });
    if (error) return { error: "connection" };
    return { sent: true };
  } catch { return { error: "connection" }; }
}
export async function changePasswordAction(locale: string, _state: AuthState, data: FormData): Promise<AuthState> {
  if (locale !== "tr" && locale !== "en") return { error: "invalid" };
  const password = data.get("password");
  if (typeof password !== "string" || password.length < 10 || password.length > 128) return { error: "invalid" };
  if (password !== data.get("confirm")) return { error: "passwordMismatch" };
  const mode = adminMode();
  try {
    if (mode === "local") {
      await assertLocalRequest();
      const jar = await cookies();
      const token = jar.get(LOCAL_RECOVERY_COOKIE)?.value ?? "";
      if (!await resetLocalPassword(token, password)) return { error: "expired" };
      jar.set(LOCAL_RECOVERY_COOKIE, "", { path: "/admin", maxAge: 0 });
      jar.delete(LOCAL_COOKIE);
    } else if (mode === "hosted") {
      await requireAdmin();
      const { error } = await (await createClient()).auth.updateUser({ password });
      if (error) return { error: "connection" };
    } else return { error: "connection" };
  } catch { return { error: "signinFailed" }; }
  redirect(adminUrl(locale, mode === "local" ? "/login?reset=1" : ""));
}
