import { metadataBots } from "./metadata-bots";

// Only these reviewed, unpersonalized routes may enter the shared edge cache.
const publicPaths = new Set([
  "/", "/en", "/menu", "/en/menu",
  "/menu/alerjen-besin-degerleri", "/en/menu/allergens",
  "/etkinlikler", "/en/events",
  "/restaurant", "/en/restaurant", "/mekan", "/en/venue",
  "/hikayemiz", "/en/our-story",
  "/rezervasyon", "/en/reservations",
  "/yasal/gizlilik", "/en/legal/privacy",
  "/yasal/kullanim-kosullari", "/en/legal/terms",
]);
const variationHeaders = ["rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch", "next-url", "accept-encoding",
  "x-vinext-interception-context", "x-vinext-interception-id", "x-vinext-mounted-slots",
  "x-vinext-rsc-render-mode", "x-vinext-rsc-state-fingerprint"];
type Context = { waitUntil(promise: Promise<unknown>): void };

export function canCachePublicRequest(request: Request) {
  const url = new URL(request.url);
  return request.method === "GET" && publicPaths.has(url.pathname)
    && [...url.searchParams.keys()].every(key => key === "_rsc")
    && !request.headers.has("authorization") && !request.headers.has("next-action")
    && !request.headers.has("cookie")
    && (request.headers.get("rsc") === "1" || (request.headers.get("accept") ?? "").includes("text/html"));
}

export async function publicResponseCache(request: Request, context: Context, cache: Cache, version: string, render: () => Promise<Response>) {
  if (!canCachePublicRequest(request)) return render();
  const url = new URL(request.url);
  const variation = variationHeaders.map(name => request.headers.get(name) ?? "");
  variation.push(metadataBots.test(request.headers.get("user-agent") ?? "") ? "blocking-head" : "streamed-head");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(variation)));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  url.searchParams.delete("_rsc");
  url.searchParams.set("__public_cache", `${version}-${hash}`);
  const key = new Request(url, { method: "GET" });
  const hit = await cache.match(key).catch(() => undefined);
  if (hit) {
    const response = new Response(hit.body, hit);
    response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    response.headers.set("X-Dortnal-Cache", "HIT");
    return response;
  }
  const response = await render();
  const varies = (response.headers.get("vary") ?? "").toLowerCase().split(",").map(value => value.trim()).filter(Boolean);
  const type = response.headers.get("content-type") ?? "";
  // Never cache redirects, errors, unexpected variants, or responses that set cookies.
  // Allowlisted public SSR routes emit Next.js's default `private, no-store`, which we override at the edge for cookie-free requests.
  if (response.status === 200 && /^(text\/html|text\/x-component)(;|$)/.test(type)
    && !response.headers.has("Set-Cookie")
    && varies.every(name => variationHeaders.includes(name))) {
    const stored = new Response(response.clone().body, response);
    stored.headers.set("Cache-Control", "public, max-age=60");
    context.waitUntil(cache.put(key, stored).catch(() => undefined));
  }
  const outgoing = new Response(response.body, response);
  outgoing.headers.set("X-Dortnal-Cache", "MISS");
  return outgoing;
}
