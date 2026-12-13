import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomBytes, scryptSync } from "node:crypto";
import { readFile, realpath, rm } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const state = vi.hoisted(() => ({
  cookies: new Map<string, string>(), host: "localhost:3000", now: Date.now(),
  fetch: vi.fn().mockResolvedValue({ ok: true }),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => state.cookies.has(name) ? { value: state.cookies.get(name) } : undefined,
    set: (name: string, value: string) => state.cookies.set(name, value),
    delete: (name: string) => state.cookies.delete(name),
  }),
  headers: async () => new Headers({ host: state.host }),
}));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`redirect:${url}`); } }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

let store: typeof import("../../src/lib/admin/local-store");
let auth: typeof import("../../src/lib/admin/auth-actions");
let access: typeof import("../../src/lib/admin/access");
let callback: typeof import("../../src/app/auth/local-recovery/route");
let directory = "";
let recoveryToken = "";
let session = "";
const email = "owner@example.com";
const password = "original-password";
const nextPassword = "replacement-password";
function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}
function emailedToken() {
  const payload = JSON.parse(state.fetch.mock.calls.at(-1)![1].body);
  const link = new URL(payload.text.match(/http:\/\/\S+/)[0]);
  expect(link.origin).toBe("http://localhost:3000");
  expect(link.pathname).toBe("/auth/local-recovery");
  return link.searchParams.get("token")!;
}

beforeAll(async () => {
  vi.stubEnv("NODE_ENV", "development");
  for (const key of ["DATABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) vi.stubEnv(key, "");
  vi.stubEnv("DORTNAL_LOCAL_NAMESPACE", `unit-recovery-${process.pid}`);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("ADMIN_EMAIL_FROM", "Dörtnal <admin@example.com>");
  vi.stubGlobal("fetch", state.fetch);
  vi.spyOn(Date, "now").mockImplementation(() => state.now);
  store = await import("../../src/lib/admin/local-store");
  auth = await import("../../src/lib/admin/auth-actions");
  access = await import("../../src/lib/admin/access");
  callback = await import("../../src/app/auth/local-recovery/route");
  directory = store.localDirectory();
});
afterAll(async () => {
  if (directory) {
    const resolved = await realpath(directory);
    const parent = await realpath(path.join(process.cwd(), ".local"));
    if (path.dirname(resolved) !== parent || !path.basename(resolved).startsWith("unit-recovery-")) throw new Error("Unsafe cleanup path");
    await rm(resolved, { recursive: true });
  }
  vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs();
});

describe("email login and local password recovery", { concurrent: false }, () => {
  it("requires email at setup and normalizes the account address", async () => {
    expect(await auth.signInAction("tr", {}, form({ password, confirm: password, setup: "yes" }))).toEqual({ error: "invalid" });
    await expect(auth.signInAction("tr", {}, form({ email: " OWNER@EXAMPLE.COM ", password, confirm: password, setup: "yes" }))).rejects.toThrow("redirect:/admin");
    expect((await store.readLocalStore()).owner?.email).toBe(email);
    expect(await store.localSignIn(password, false, "other@example.com")).toBeNull();
    expect(await store.localSignIn(password)).toBeNull();
  });

  it("attaches an email to legacy accounts only after verifying the old password", async () => {
    const salt = randomBytes(16).toString("hex");
    await store.changeLocalStore(data => {
      data.owner = { salt, hash: scryptSync(password, salt, 64).toString("hex"), sessions: [] };
      data.menu = { mainCategories: [], categories: [], items: [] };
    });
    expect(await auth.signInAction("tr", {}, form({ email, password: "wrong-password" }))).toEqual({ error: "signinFailed" });
    expect((await store.readLocalStore()).owner?.email).toBeUndefined();
    await expect(auth.signInAction("tr", {}, form({ email, password }))).rejects.toThrow("redirect:/admin");
    session = state.cookies.get(access.LOCAL_COOKIE)!;
    expect(await access.requireAdmin()).toMatchObject({ id: "local-owner" });
    expect((await store.readLocalStore()).menu).toEqual({ mainCategories: [], categories: [], items: [] });
    const raw = await readFile(path.join(directory, "events.json"), "utf8");
    expect(raw).not.toContain(password); expect(raw).not.toContain(session);
  });

  it("reports missing email configuration consistently and rejects non-loopback requests", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    for (const address of [email, "unknown@example.com"]) {
      expect(await auth.resetPasswordAction("tr", {}, form({ email: address }))).toEqual({ error: "recoveryUnavailable" });
    }
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://attacker.example");
    expect(await auth.resetPasswordAction("tr", {}, form({ email }))).toEqual({ error: "recoveryUnavailable" });
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
    state.host = "attacker.example";
    expect(await auth.resetPasswordAction("tr", {}, form({ email }))).toEqual({ error: "connection" });
    expect((await callback.GET(new Request("http://attacker.example/auth/local-recovery?token=test"))).status).toBe(403);
    state.host = "localhost:3000";
    expect(state.fetch).not.toHaveBeenCalled();
  });

  it("emails only the stored address, stores only a hash, and throttles repeated sends", async () => {
    expect(await auth.resetPasswordAction("tr", {}, form({ email: "unknown@example.com" }))).toEqual({ sent: true });
    expect(state.fetch).not.toHaveBeenCalled();
    expect(await auth.resetPasswordAction("tr", {}, form({ email: " OWNER@EXAMPLE.COM " }))).toEqual({ sent: true });
    expect(state.fetch).toHaveBeenCalledTimes(1);
    const [endpoint, options] = state.fetch.mock.calls[0];
    expect(endpoint).toBe("https://api.resend.com/emails");
    expect(JSON.parse(options.body).to).toEqual([email]);
    recoveryToken = emailedToken();
    expect(recoveryToken).toMatch(/^[a-f0-9]{64}$/);
    expect((await store.readLocalStore()).owner?.recovery?.hash).toBe(store.sessionHash(recoveryToken));
    expect(await readFile(path.join(directory, "events.json"), "utf8")).not.toContain(recoveryToken);
    expect(await auth.resetPasswordAction("tr", {}, form({ email }))).toEqual({ sent: true });
    expect(state.fetch).toHaveBeenCalledTimes(1);
  });

  it("exchanges the emailed link for a restricted cookie without consuming it or signing in", async () => {
    state.cookies.delete(access.LOCAL_COOKIE);
    const response = await callback.GET(new Request(`http://0.0.0.0:3000/auth/local-recovery?token=${recoveryToken}`));
    if (!(response instanceof NextResponse)) throw new Error("Expected recovery redirect");
    expect(response.headers.get("location")).toBe("http://localhost:3000/admin/password");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.cookies.get(store.LOCAL_RECOVERY_COOKIE)).toMatchObject({ value: recoveryToken, httpOnly: true, path: "/admin", sameSite: "strict" });
    expect(response.cookies.get(access.LOCAL_COOKIE)).toBeUndefined();
    expect(await store.validLocalRecovery(recoveryToken)).toBe(true);
    expect((await callback.GET(new Request("http://localhost:3000/auth/local-recovery?token=bad"))).headers.get("location")).toContain("expired=1");
  });

  it("requires a valid recovery cookie and matching strong passwords", async () => {
    expect(await auth.changePasswordAction("tr", {}, form({ password: nextPassword, confirm: nextPassword }))).toEqual({ error: "expired" });
    state.cookies.set(store.LOCAL_RECOVERY_COOKIE, recoveryToken);
    expect(await auth.changePasswordAction("tr", {}, form({ password: "short", confirm: "short" }))).toEqual({ error: "invalid" });
    expect(await auth.changePasswordAction("tr", {}, form({ password: nextPassword, confirm: "different" }))).toEqual({ error: "passwordMismatch" });
    expect(await store.validLocalRecovery(recoveryToken)).toBe(true);
  });

  it("resets once, invalidates all old sessions, and preserves menu data", async () => {
    await expect(auth.changePasswordAction("tr", {}, form({ password: nextPassword, confirm: nextPassword }))).rejects.toThrow("redirect:/admin/login?reset=1");
    expect(state.cookies.get(store.LOCAL_RECOVERY_COOKIE)).toBe("");
    expect(await store.validLocalRecovery(recoveryToken)).toBe(false);
    expect(await store.resetLocalPassword(recoveryToken, "another-password")).toBe(false);
    state.cookies.set(access.LOCAL_COOKIE, session);
    await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
    expect(await store.localSignIn(password, false, email)).toBeNull();
    expect(await store.localSignIn(nextPassword, false, email)).toHaveLength(64);
    expect((await store.readLocalStore()).menu).toEqual({ mainCategories: [], categories: [], items: [] });
  });

  it("expires links and supersedes an older link when a new one is emailed", async () => {
    state.now += 61_000;
    await auth.resetPasswordAction("tr", {}, form({ email }));
    const first = emailedToken();
    state.now += 61_000;
    await auth.resetPasswordAction("tr", {}, form({ email }));
    const second = emailedToken();
    expect(second).not.toBe(first);
    expect(await store.validLocalRecovery(first)).toBe(false);
    expect(await store.validLocalRecovery(second)).toBe(true);
    state.now += 15 * 60_000;
    expect(await store.validLocalRecovery(second)).toBe(false);
    expect(await store.resetLocalPassword(second, "another-password")).toBe(false);
  });

  it("keeps a previously issued link when the email provider fails", async () => {
    state.now += 61_000;
    await auth.resetPasswordAction("tr", {}, form({ email }));
    const previous = emailedToken();
    state.now += 61_000;
    state.fetch.mockResolvedValueOnce({ ok: false });
    expect(await auth.resetPasswordAction("tr", {}, form({ email }))).toEqual({ error: "connection" });
    expect(await store.validLocalRecovery(previous)).toBe(true);
  });

  it("limits delivery to five emails per hour", async () => {
    await auth.resetPasswordAction("tr", {}, form({ email }));
    const sends = state.fetch.mock.calls.length;
    state.now += 61_000;
    expect(await auth.resetPasswordAction("tr", {}, form({ email }))).toEqual({ sent: true });
    expect(state.fetch).toHaveBeenCalledTimes(sends);
  });
});
