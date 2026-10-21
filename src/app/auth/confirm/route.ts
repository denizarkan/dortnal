import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { adminUrl } from "@/lib/events/model";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "tr";
  const tokenHash = url.searchParams.get("token_hash");
  const code = url.searchParams.get("code");
  try {
    const client = await createClient();
    const result = tokenHash && url.searchParams.get("type") === "recovery"
      ? await client.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
      : code ? await client.auth.exchangeCodeForSession(code) : null;
    if (result && !result.error) return NextResponse.redirect(new URL(adminUrl(locale, "/password"), url.origin));
  } catch { /* A failed or expired link goes back to sign-in without exposing the token. */ }
  return NextResponse.redirect(new URL(adminUrl(locale, "/login?expired=1"), url.origin));
}
