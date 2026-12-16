import handler from "vinext/server/fetch-handler";
import { publicResponseCache } from "../src/lib/public-response-cache";

const CANONICAL_HOST = "www.dortnalurla.com";
const APEX_HOST = "dortnalurla.com";
const PRODUCTION_HOSTS = new Set([CANONICAL_HOST]);

function applySecurityHeaders(headers: Headers, isHttps: boolean) {
  if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("X-Frame-Options")) headers.set("X-Frame-Options", "DENY");
  if (!headers.has("Referrer-Policy")) headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (!headers.has("Permissions-Policy")) headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isHttps && !headers.has("Strict-Transport-Security")) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();
    const isHttps = url.protocol === "https:";

    if (hostname === APEX_HOST) {
      const target = new URL(url.href);
      target.protocol = "https:";
      target.hostname = CANONICAL_HOST;
      const headers = new Headers({
        Location: target.href,
        "Cache-Control": "public, max-age=3600",
      });
      applySecurityHeaders(headers, true);
      return new Response(null, { status: 308, headers });
    }

    const isProductionHost = PRODUCTION_HOSTS.has(hostname);

    if (!isProductionHost && url.pathname === "/robots.txt") {
      const headers = new Headers({
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      });
      applySecurityHeaders(headers, isHttps);
      return new Response("User-agent: *\nDisallow: /\n", { status: 200, headers });
    }

    const response = await publicResponseCache(
      request,
      ctx,
      caches.default,
      env.WORKER_VERSION.id,
      () => handler.fetch(request, env, ctx),
    );

    const outgoing = new Response(response.body, response);
    applySecurityHeaders(outgoing.headers, isHttps);
    if (!isProductionHost) {
      outgoing.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    }

    return outgoing;
  },
};

export default worker;
