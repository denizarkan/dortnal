import "server-only";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { createClient } from "../auth/server";
import { getDb } from "@/db";
import { adminAccess } from "@/db/schema";
import { adminMode } from "./mode";
import { readLocalStore, sessionHash } from "./local-store";
import { hasSupabaseSessionCookie } from "../auth/session-cookie";
export const LOCAL_COOKIE = "dortnal-local-admin";
export class AdminError extends Error {
  constructor(public code: "unauthorized" | "conflict" | "missing" | "upload" | "storage") { super(code); }
}
export async function assertLocalRequest() {
  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) throw new AdminError("unauthorized");
  return host;
}
export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) throw new AdminError("unauthorized");
  try {
    const parsedOrigin = new URL(origin);
    const requestUrl = new URL(request.url);
    const expectedHost = request.headers.get("host") || requestUrl.host;
    if (parsedOrigin.host !== expectedHost || parsedOrigin.protocol !== requestUrl.protocol) {
      throw new AdminError("unauthorized");
    }
  } catch (error) {
    if (error instanceof AdminError) throw error;
    throw new AdminError("unauthorized");
  }
}
export async function requireAdmin() {
  const mode = adminMode();
  if (mode === "local") {
    await assertLocalRequest();
    const token = (await cookies()).get(LOCAL_COOKIE)?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new AdminError("unauthorized");
    const { owner } = await readLocalStore();
    if (!owner?.sessions.some(session => session.hash === sessionHash(token) && session.expires > Date.now())) throw new AdminError("unauthorized");
    return { id: "local-owner", mode };
  }
  if (mode !== "hosted") throw new AdminError("unauthorized");
  if (!hasSupabaseSessionCookie((await cookies()).getAll())) throw new AdminError("unauthorized");
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new AdminError("unauthorized");
  const [access] = await getDb().select().from(adminAccess).where(eq(adminAccess.userId, user.id)).limit(1);
  if (!access?.active) throw new AdminError("unauthorized");
  return { id: user.id, mode };
}
