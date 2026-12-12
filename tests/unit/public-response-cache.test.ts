import { beforeEach, describe, expect, it, vi } from "vitest";
import { canCachePublicRequest, publicResponseCache } from "../../src/lib/public-response-cache";

const origin = "https://dortnal.example";
const request = (path = "/", headers: Record<string, string> = {}) => new Request(origin + path, { headers: { accept: "text/html", ...headers } });
let entries: Map<string, Response>;
let cache: Cache;
let pending: Promise<unknown>[];
const context = { waitUntil: (promise: Promise<unknown>) => { pending.push(promise); } };
const html = () => new Response("public menu", { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", vary: "rsc, next-router-state-tree" } });
beforeEach(() => {
  entries = new Map(); pending = [];
  cache = {
    match: async (key: Request) => entries.get(key.url)?.clone(),
    put: async (key: Request, value: Response) => { entries.set(key.url, value.clone()); },
  } as unknown as Cache;
});

describe("public edge responses", () => {
  it("reuses public responses for 60 seconds without exposing shared browser caching or session cookies", async () => {
    const render = vi.fn(async () => html());
    await publicResponseCache(request(), context, cache, "build-a", render);
    await Promise.all(pending);
    const response = await publicResponseCache(request(), context, cache, "build-a", render);
    expect(render).toHaveBeenCalledTimes(1);
    expect(response.headers.get("X-Dortnal-Cache")).toBe("HIT");
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=0, must-revalidate");
    expect(response.headers.has("Set-Cookie")).toBe(false);
    expect([...entries.values()][0].headers.get("Cache-Control")).toBe("public, max-age=60");
    expect([...entries.values()][0].headers.has("Set-Cookie")).toBe(false);
  });
  it("keeps HTML, RSC, router trees, language paths, and deployments separate", async () => {
    const render = vi.fn(async () => html());
    for (const [req, version] of [
      [request(), "a"], [request("/", { rsc: "1" }), "a"],
      [request("/", { rsc: "1", "next-router-state-tree": "tree-a" }), "a"],
      [request("/", { rsc: "1", "x-vinext-rsc-state-fingerprint": "state-a" }), "a"],
      [request("/", { "user-agent": "Googlebot" }), "a"],
      [request("/en"), "a"], [request(), "b"],
    ] as const) {
      await publicResponseCache(req, context, cache, version, render);
      await Promise.all(pending);
    }
    expect(render).toHaveBeenCalledTimes(7);
  });
  it("bypasses admin, authentication, APIs, actions, unknown routes, query parameters, and requests with cookies", () => {
    for (const path of ["/admin", "/admin/login", "/auth/confirm", "/api/admin/event-media", "/unknown", "/menu?preview=1", "/iletisim", "/en/contact"]) expect(canCachePublicRequest(request(path))).toBe(false);
    const privateHeaders: Record<string, string>[] = [{ authorization: "Bearer private" }, { "next-action": "action" }, { cookie: "sb-project-auth-token=session" }, { cookie: "dortnal-local-admin=session" }, { cookie: "NEXT_LOCALE=tr" }];
    for (const headers of privateHeaders) expect(canCachePublicRequest(request("/menu", headers))).toBe(false);
    expect(canCachePublicRequest(new Request(origin, { method: "POST" }))).toBe(false);
  });
  it("does not store errors, redirects, unexpected variations, or private cookies", async () => {
    for (const response of [new Response("failed", { status: 503 }), Response.redirect(origin + "/admin/login"), new Response("private", { headers: { "content-type": "text/html", "set-cookie": "session=private" } }), new Response("variant", { headers: { "content-type": "text/html", vary: "cookie" } })]) {
      await publicResponseCache(request(), context, cache, "a", async () => response);
    }
    await Promise.all(pending);
    expect(entries.size).toBe(0);
  });
});
