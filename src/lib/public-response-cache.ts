// Only these reviewed, unpersonalized routes may enter the shared edge cache.
const publicPaths = new Set([
  "/", "/en", "/menu", "/en/menu", "/etkinlikler", "/en/events",
  "/restaurant", "/en/restaurant", "/mekan", "/en/venue",
  "/hikayemiz", "/en/our-story", "/iletisim", "/en/contact",
  "/rezervasyon", "/en/reservations",
  "/yasal/gizlilik", "/en/legal/privacy", "/yasal/cerezler",
  "/en/legal/cookies", "/yasal/kullanim-kosullari", "/en/legal/terms",
]);
const variationHeaders = ["rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch", "next-url", "accept-encoding"];
type Context = { waitUntil(promise: Promise<unknown>): void };

export function canCachePublicRequest(request: Request) {
  const url = new URL(request.url);
  const cookies = (request.headers.get("cookie") ?? "").split(";").map(value => value.trim()).filter(Boolean);
  return request.method === "GET" && publicPaths.has(url.pathname)
    && [...url.searchParams.keys()].every(key => key === "_rsc")
    && !request.headers.has("authorization") && !request.headers.has("next-action")
    && cookies.every(cookie => cookie.startsWith("NEXT_LOCALE="))
    && (request.headers.get("rsc") === "1" || (request.headers.get("accept") ?? "").includes("text/html"));
}

export async function publicResponseCache(request: Request, context: Context, cache: Cache, version: string, render: () => Promise<Response>) {
  if (!canCachePublicRequest(request)) return render();
  const url = new URL(request.url);
  const variation = variationHeaders.map(name => request.headers.get(name) ?? "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(variation)));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  url.searchParams.set("__public_cache", `${version}-${hash}`);
  const key = new Request(url, { method: "GET" });
  const hit = await cache.match(key).catch(() => undefined);
  if (hit) {
    const response = new Response(hit.body, hit);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Dortnal-Cache", "HIT");
    response.headers.set("Set-Cookie", `NEXT_LOCALE=${url.pathname === "/en" || url.pathname.startsWith("/en/") ? "en" : "tr"}; Path=/; SameSite=lax`);
    return response;
  }
  const response = await render();
  const cookies = response.headers.getSetCookie();
  const varies = (response.headers.get("vary") ?? "").toLowerCase().split(",").map(value => value.trim()).filter(Boolean);
  const type = response.headers.get("content-type") ?? "";
  // Never cache redirects, errors, unexpected variants, or session cookies.
  if (response.status === 200 && /^(text\/html|text\/x-component)(;|$)/.test(type)
    && cookies.every(cookie => cookie.startsWith("NEXT_LOCALE="))
    && varies.every(name => variationHeaders.includes(name))) {
    const stored = new Response(response.clone().body, response);
    stored.headers.delete("Set-Cookie");
    stored.headers.set("Cache-Control", "public, max-age=60");
    context.waitUntil(cache.put(key, stored).catch(() => undefined));
  }
  const outgoing = new Response(response.body, response);
  outgoing.headers.set("X-Dortnal-Cache", "MISS");
  return outgoing;
}
