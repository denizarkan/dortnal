import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { adminMode } from "@/lib/admin/mode";
import { adminUrl } from "@/lib/events/model";

function privateRedirect(target: URL) {
  const response = NextResponse.redirect(target);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "tr";
  if (adminMode() !== "hosted") return privateRedirect(new URL(adminUrl(locale, "/login"), url.origin));
  const tokenHash = url.searchParams.get("token_hash");
  const code = url.searchParams.get("code");
  try {
    const client = await createClient();
    const result = tokenHash && url.searchParams.get("type") === "recovery"
      ? await client.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
      : code ? await client.auth.exchangeCodeForSession(code) : null;
    if (result && !result.error) return privateRedirect(new URL(adminUrl(locale, "/password"), url.origin));
  } catch { /* A failed or expired link goes back to sign-in without exposing the token. */ }
  return privateRedirect(new URL(adminUrl(locale, "/login?expired=1"), url.origin));
}
