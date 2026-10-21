import { NextResponse } from "next/server";
import { adminMode } from "@/lib/admin/mode";
import { assertLocalRequest } from "@/lib/admin/access";
import { LOCAL_RECOVERY_COOKIE, validLocalRecovery } from "@/lib/admin/local-store";

export async function GET(request: Request) {
  if (adminMode() !== "local") return new Response(null, { status: 404 });
  let host: string;
  try { host = await assertLocalRequest(); } catch { return new Response(null, { status: 403 }); }
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const valid = await validLocalRecovery(token);
  // Next's internal URL can contain its 0.0.0.0 bind address. Use the verified
  // loopback Host so redirects and the recovery cookie stay on the opened site.
  const origin = `${url.protocol}//${host}`;
  const response = NextResponse.redirect(new URL(valid ? "/admin/password" : "/admin/login?expired=1", origin));
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  if (valid) {
    // Visiting a link grants access only to the password form. Consume it on submit.
    response.cookies.set(LOCAL_RECOVERY_COOKIE, token, { httpOnly: true, sameSite: "strict", secure: url.protocol === "https:", path: "/admin", maxAge: 15 * 60 });
  }
  return response;
}
