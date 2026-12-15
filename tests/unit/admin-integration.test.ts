import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import path from "node:path";
import { readFile, realpath, rm } from "node:fs/promises";
import { upcomingEvents } from "../../src/lib/events/model";

const state = vi.hoisted(() => ({ cookies: new Map<string, string>(), host: "localhost:3000", user: null as null | { id: string }, active: false }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => state.cookies.has(name) ? { value: state.cookies.get(name) } : undefined, getAll: () => [...state.cookies].map(([name, value]) => ({ name, value })), set: (name: string, value: string) => state.cookies.set(name, value), delete: (name: string) => state.cookies.delete(name) }),
  headers: async () => new Headers({ host: state.host }),
}));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`redirect:${url}`); } }));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), updateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/auth/server", () => ({ createClient: async () => ({ auth: { getUser: async () => ({ data: { user: state.user }, error: null }) } }) }));
vi.mock("@/db", () => ({ getDb: () => ({ select: () => ({ from: () => ({ where: () => ({ limit: async () => state.active ? [{ active: true }] : [] }) }) }) }) }));

let store: typeof import("../../src/lib/admin/local-store");
let access: typeof import("../../src/lib/admin/access");
let actions: typeof import("../../src/lib/events/actions");
let auth: typeof import("../../src/lib/admin/auth-actions");
let repository: typeof import("../../src/lib/events/repository");
let mode: typeof import("../../src/lib/admin/mode");
let token = "";
let savedId = "";
let testDirectory = "";
const input = {
  eventType: "special",
  titleTr: "Yerel test", descriptionTr: "Yalnızca doğrulama için",
  descriptionRichTr: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Yalnızca doğrulama için", marks: [{ type: "bold" }] }] }] },
  posterUrl: "/assets/images/test.jpg", posterAltTr: "Test",
  date: "2090-10-17", startTime: "19:00", endTime: "00:00", endNextDay: true, weekly: true, recurrenceEnabled: true, priceKurus: 250000,
};
function payload(value: object) { const data = new FormData(); data.set("event", JSON.stringify(value)); return data; }

beforeAll(async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("DATABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
  vi.stubEnv("DORTNAL_LOCAL_NAMESPACE", `unit-admin-${process.pid}`);
  store = await import("../../src/lib/admin/local-store"); access = await import("../../src/lib/admin/access");
  actions = await import("../../src/lib/events/actions"); auth = await import("../../src/lib/admin/auth-actions");
  repository = await import("../../src/lib/events/repository"); mode = await import("../../src/lib/admin/mode");
  testDirectory = store.localDirectory();
});
afterAll(async () => {
  if (testDirectory) {
    const resolved = await realpath(testDirectory);
    const parent = await realpath(path.join(process.cwd(), ".local"));
    if (path.dirname(resolved) !== parent || !path.basename(resolved).startsWith("unit-admin-")) throw new Error("Unsafe test cleanup path");
    await rm(resolved, { recursive: true });
  }
  vi.unstubAllEnvs();
});

describe("local event administration", { concurrent: false }, () => {
  it("denies unauthenticated reads and mutations before parsing input", async () => {
    await expect(repository.adminEvents()).rejects.toThrow("unauthorized");
    expect(await actions.saveEventAction(payload(input))).toEqual({ ok: false, error: "unauthorized" });
    expect(await actions.deleteEventAction("invalid", 1)).toEqual({ ok: false, error: "unauthorized" });
    expect(await actions.toggleRecurringAction("invalid", 1, false)).toEqual({ ok: false, error: "unauthorized" });
  });
  it("sets a hashed owner password once and creates a usable session", async () => {
    const data = new FormData(); data.set("email", "admin@example.com"); data.set("password", "local-test-password"); data.set("confirm", "local-test-password"); data.set("setup", "yes");
    await expect(auth.signInAction("tr", {}, data)).rejects.toThrow("redirect:/admin");
    token = state.cookies.get(access.LOCAL_COOKIE)!;
    expect(token).toHaveLength(64); expect(await access.requireAdmin()).toMatchObject({ id: "local-owner" });
    const text = await readFile(path.join(testDirectory, "events.json"), "utf8");
    expect(text).not.toContain("local-test-password"); expect(text).not.toContain(token);
    expect(await store.localSignIn("a-different-password", true, "admin@example.com")).toBeNull();
  });
  it("saves and reloads a Turkish-only event and image without English input", async () => {
    const data = payload(input);
    data.set("poster", new File([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jh2kAAAAASUVORK5CYII=", "base64")], "test.png", { type: "image/png" }));
    const result = await actions.saveEventAction(data);
    expect(result.ok).toBe(true);
    if (!result.ok || !result.event) throw new Error("Event was not saved");
    savedId = result.event.id;
    expect(result.event.posterUrl).toMatch(/^\/api\/local-posters\//);
    const saved = (await repository.adminEvents())[0];
    expect(saved.id).toBe(savedId); expect(saved.priceKurus).toBe(250000);
    expect(saved).not.toHaveProperty("artists");
    expect(saved).not.toHaveProperty("hostTr");
    expect(saved).not.toHaveProperty("hostEn");
    expect(saved.descriptionRichTr).toEqual(input.descriptionRichTr);
    expect(saved.descriptionRichEn).toEqual(input.descriptionRichTr);
    expect((await store.readLocalStore()).events).toHaveLength(1);
    const publicData = await repository.publicEvents();
    expect(JSON.stringify(publicData)).not.toContain("sessions");
    expect(upcomingEvents(publicData, new Date("2089-01-01"))[0].event.id).toBe(savedId);
  });
  it("pauses/resumes all future repeats and rejects stale writes", async () => {
    const stopped = await actions.toggleRecurringAction(savedId, 1, false);
    expect(stopped.ok).toBe(true);
    expect(upcomingEvents(await repository.publicEvents(), new Date("2089-01-01"))).toEqual([]);
    expect(await actions.saveEventAction(payload({ ...input, id: savedId, version: 1 }))).toMatchObject({ ok: false, error: "conflict" });
    expect(await actions.toggleRecurringAction(savedId, 2, true)).toMatchObject({ ok: true });
    expect(upcomingEvents(await repository.publicEvents(), new Date("2089-01-01"))).toHaveLength(1);
  });
  it("validates Turkish content, prices, and uploaded file signatures", async () => {
    expect(await actions.saveEventAction(payload({ ...input, titleTr: "" }))).toMatchObject({ ok: false, error: "invalid" });
    const data = payload(input); data.set("poster", new File(["<svg onload='alert(1)'></svg>"], "spoof.png", { type: "image/png" }));
    expect(await actions.saveEventAction(data)).toMatchObject({ ok: false, error: "upload" });
    expect((await repository.adminEvents()).length).toBe(1);
  });
  it("updates the event selection and description without artist storage", async () => {
    const result = await actions.saveEventAction(payload({ ...input, id: savedId, version: 3, eventType: "karaoke", descriptionTr: "Sanatçı bilgisi açıklamada.", descriptionRichTr: null }));
    expect(result).toMatchObject({ ok: true, event: { eventType: "karaoke", titleTr: "Karaoke", descriptionTr: "Sanatçı bilgisi açıklamada.", version: 4 } });
    const reloaded = (await repository.adminEvents())[0];
    expect(reloaded.eventType).toBe("karaoke");
    expect(reloaded).not.toHaveProperty("artists");
    expect((await repository.publicEvents())[0].descriptionTr).toBe("Sanatçı bilgisi açıklamada.");
  });
  it("deletes the record from both public and admin data", async () => {
    expect(await actions.deleteEventAction(savedId, 2)).toMatchObject({ ok: false, error: "conflict" });
    expect(await actions.deleteEventAction(savedId, 4)).toMatchObject({ ok: true });
    expect(await repository.publicEvents()).toEqual([]);
  });
  it("saves, edits, and clears admission notes in admin and public records", async () => {
    const notes = "Bir içecek dahildir.\nÖdeme kapıda yapılır.";
    const created = await actions.saveEventAction(payload({ ...input, priceNotes: `  ${notes}  ` }));
    if (!created.ok || !created.event) throw new Error("Event with admission notes was not saved");
    const id = created.event.id;
    expect((await repository.adminEvents()).find(event => event.id === id)?.priceNotes).toBe(notes);
    expect((await repository.publicEvents()).find(event => event.id === id)?.priceNotes).toBe(notes);
    expect((await store.readLocalStore()).events.find(event => event.id === id)?.priceNotes).toBe(notes);
    expect(await actions.saveEventAction(payload({ ...input, id, version: 1, priceNotes: "x".repeat(2001) }))).toMatchObject({ ok: false, error: "invalid", fields: ["priceNotes"] });
    const edited = await actions.saveEventAction(payload({ ...input, id, version: 1, priceNotes: "Rezervasyon gereklidir." }));
    expect(edited).toMatchObject({ ok: true, event: { priceNotes: "Rezervasyon gereklidir.", version: 2 } });
    expect((await repository.adminEvents()).find(event => event.id === id)?.priceNotes).toBe("Rezervasyon gereklidir.");
    const cleared = await actions.saveEventAction(payload({ ...input, id, version: 2, priceNotes: "  " }));
    expect(cleared).toMatchObject({ ok: true, event: { priceNotes: "", version: 3 } });
    expect((await repository.publicEvents()).find(event => event.id === id)?.priceNotes).toBe("");
    expect(await actions.deleteEventAction(id, 3)).toMatchObject({ ok: true });
  });
  it("saves and reloads Canlı Müzik events in admin and public data", async () => {
    const created = await actions.saveEventAction(payload({ ...input, eventType: "liveMusic" }));
    if (!created.ok || !created.event) throw new Error("Live music event was not saved");
    const id = created.event.id;
    expect(created.event).toMatchObject({ eventType: "liveMusic", titleTr: "Canlı Müzik" });
    expect((await repository.adminEvents()).find(event => event.id === id)).toMatchObject({ eventType: "liveMusic", titleTr: "Canlı Müzik" });
    expect((await repository.publicEvents()).find(event => event.id === id)).toMatchObject({ eventType: "liveMusic", titleTr: "Canlı Müzik" });
    expect(await actions.deleteEventAction(id, 1)).toMatchObject({ ok: true });
  });
  it("uploads a video larger than the action body limit, saves it, and serves seek ranges", async () => {
    const { POST } = await import("../../src/app/api/admin/event-media/route");
    const { GET } = await import("../../src/app/api/local-posters/[name]/route");
    const bytes = new Uint8Array(6 * 1024 * 1024);
    bytes.set([0, 0, 0, 24, ...Buffer.from("ftypisom"), 0, 0, 0, 0, ...Buffer.from("isommp42")]);
    const body = new FormData(); body.set("poster", new File([bytes], "test.mp4", { type: "video/mp4" }));
    const rejected = await POST(new Request("http://localhost:3000/api/admin/event-media", { method: "POST", headers: { host: "localhost:3000", origin: "https://other.example" }, body }));
    expect(rejected.status).toBe(403);
    const response = await POST(new Request("http://localhost:3000/api/admin/event-media", { method: "POST", headers: { host: "localhost:3000", origin: "http://localhost:3000" }, body }));
    expect(response.status).toBe(200);
    const { url } = await response.json();
    expect(url).toMatch(/\.mp4$/);
    const saved = await actions.saveEventAction(payload({ ...input, posterUrl: url }));
    expect(saved.ok).toBe(true);
    if (!saved.ok || !saved.event) throw new Error("Video event was not saved");
    expect((await repository.publicEvents())[0].posterUrl).toBe(url);
    const params = Promise.resolve({ name: url.split("/").pop()! });
    const partial = await GET(new Request(`http://localhost:3000${url}`, { headers: { range: "bytes=0-23" } }), { params });
    expect(partial.status).toBe(206);
    expect(partial.headers.get("content-type")).toBe("video/mp4");
    expect(partial.headers.get("content-range")).toBe(`bytes 0-23/${bytes.length}`);
    expect(new Uint8Array(await partial.arrayBuffer())).toEqual(bytes.slice(0, 24));
    const invalid = await GET(new Request(`http://localhost:3000${url}`, { headers: { range: `bytes=${bytes.length}-` } }), { params });
    expect(invalid.status).toBe(416);
    expect(await actions.deleteEventAction(saved.event.id, saved.event.version)).toMatchObject({ ok: true });
  });
  it("stores and serves a captured companion JPEG poster alongside an uploaded video and rejects spoofed stills", async () => {
    const { POST } = await import("../../src/app/api/admin/event-media/route");
    const { GET } = await import("../../src/app/api/local-posters/[name]/route");
    const videoBytes = Uint8Array.from([0, 0, 0, 24, ...Buffer.from("ftypisom"), 0, 0, 0, 0, ...Buffer.from("isommp42")]);
    const jpegBytes = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Buffer.from("JFIF"), 0x00, 0x01, 0xff, 0xd9]);

    const badBody = new FormData();
    badBody.set("poster", new File([videoBytes], "clip.mp4", { type: "video/mp4" }));
    badBody.set("posterImage", new File(["<svg onload='alert(1)'></svg>"], "poster.jpg", { type: "image/jpeg" }));
    const rejected = await POST(new Request("http://localhost:3000/api/admin/event-media", { method: "POST", headers: { host: "localhost:3000", origin: "http://localhost:3000" }, body: badBody }));
    expect(rejected.status).toBe(400);

    const body = new FormData();
    body.set("poster", new File([videoBytes], "clip.mp4", { type: "video/mp4" }));
    body.set("posterImage", new File([jpegBytes], "poster.jpg", { type: "image/jpeg" }));
    const response = await POST(new Request("http://localhost:3000/api/admin/event-media", { method: "POST", headers: { host: "localhost:3000", origin: "http://localhost:3000" }, body }));
    expect(response.status).toBe(200);
    const { url, posterImageUrl } = await response.json();
    expect(url).toMatch(/^\/api\/local-posters\/[a-f0-9-]{36}\.mp4$/);
    expect(posterImageUrl).toBe(url.replace(/\.mp4$/, ".jpg"));

    const posterName = posterImageUrl.split("/").pop()!;
    const stillResponse = await GET(new Request(`http://localhost:3000${posterImageUrl}`), { params: Promise.resolve({ name: posterName }) });
    expect(stillResponse.status).toBe(200);
    expect(stillResponse.headers.get("content-type")).toBe("image/jpeg");
    expect(new Uint8Array(await stillResponse.arrayBuffer())).toEqual(jpegBytes);
  });
  it("rejects a non-loopback host and invalidates the cookie on sign-out", async () => {
    state.host = "attacker.example"; await expect(access.requireAdmin()).rejects.toThrow("unauthorized"); state.host = "localhost:3000";
    await expect(auth.signOutAction("tr")).rejects.toThrow("redirect:/admin/login");
    state.cookies.set(access.LOCAL_COOKIE, token); await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
  });
  it("throttles repeated incorrect local passwords", async () => {
    for (let n = 0; n < 5; n++) expect(await store.localSignIn("incorrect-password", false, "admin@example.com")).toBeNull();
    expect(await store.localSignIn("local-test-password", false, "admin@example.com")).toBeNull();
  });
  it("disables local mode in production and with partial service configuration", async () => {
    vi.stubEnv("NODE_ENV", "production"); expect(mode.adminMode()).toBe("unconfigured");
    await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
    vi.stubEnv("NODE_ENV", "development"); vi.stubEnv("DATABASE_URL", "postgresql://example.invalid/database");
    expect(mode.adminMode()).toBe("unconfigured");
  });
  it("requires an active provisioned admin for hosted access, not just a login", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co"); vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-key");
    expect(mode.adminMode()).toBe("hosted");
    await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
    state.cookies.set("sb-project-auth-token", "test-session");
    await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
    state.user = { id: "8a5a16c2-8798-4f98-8642-6e6aa0064271" };
    await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
    state.active = true; expect(await access.requireAdmin()).toMatchObject({ id: state.user.id, mode: "hosted" });
    state.active = false; await expect(access.requireAdmin()).rejects.toThrow("unauthorized");
  });
});
