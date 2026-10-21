import createMiddleware from "next-intl/middleware";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { hasSupabaseSessionCookie } from "./lib/auth/session-cookie";

const localize = createMiddleware(routing);
export default async function proxy(request: NextRequest) {
  if (/^\/(en|tr)\/admin(?:\/|$)/.test(request.nextUrl.pathname)) {
    const target = request.nextUrl.clone();
    target.pathname = target.pathname.replace(/^\/(en|tr)(?=\/admin)/, "");
    const response = NextResponse.redirect(target);
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    return response;
  }
  const isAdmin = /^\/(?:tr\/|en\/)?admin(?:\/|$)/.test(request.nextUrl.pathname);
  const refreshed: { name: string; value: string; options: CookieOptions }[] = [];
  if (isAdmin && hasSupabaseSessionCookie(request.cookies.getAll()) && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (values) => { values.forEach(value => { request.cookies.set(value.name, value.value); refreshed.push(value); }); },
      },
    });
    // Refresh cookies here; every protected page/action separately verifies identity and access.
    await client.auth.getUser();
  }
  const response = localize(request);
  refreshed.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  if (isAdmin) response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export const config = {
  matcher: ["/((?!api|auth|_next|_vercel|.*\\..*).*)"],
};
