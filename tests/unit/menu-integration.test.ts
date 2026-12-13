import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import path from "node:path";
import { readFile, readdir, realpath, rm, writeFile } from "node:fs/promises";

const state = vi.hoisted(() => ({ cookies: new Map<string, string>(), host: "localhost:3000" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (name: string) => state.cookies.has(name) ? { value: state.cookies.get(name) } : undefined }), headers: async () => new Headers({ host: state.host }) }));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), updateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/auth/server", () => ({ createClient: vi.fn() }));
vi.mock("@/db", () => ({ getDb: vi.fn() }));
let store: typeof import("../../src/lib/admin/local-store");
let actions: typeof import("../../src/lib/menu/actions");
let repository: typeof import("../../src/lib/menu/repository");
let directory = "";
let categoryId = "";
let itemId = "";
const category = { group: "food", nameTr: "Test kategorisi", nameEn: "Test category", descriptionTr: "Kategori açıklaması", descriptionEn: "Category description", noteTr: "Alt not", noteEn: "Note", visible: true };
const item = { nameTr: "Test yemeği", nameEn: "Test dish", descriptionTr: "Tam açıklama", descriptionEn: "Complete description", visible: true, variants: [{ labelTr: "", labelEn: "", priceKurus: 50000 }], extras: [] };
function payload(value: object, photo?: File) { const data = new FormData(); data.set("item", JSON.stringify(value)); if (photo) data.set("image", photo); return data; }
beforeAll(async () => {
  vi.stubEnv("NODE_ENV", "development"); vi.stubEnv("DATABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", ""); vi.stubEnv("DORTNAL_LOCAL_NAMESPACE", `unit-menu-${process.pid}`);
  store = await import("../../src/lib/admin/local-store"); actions = await import("../../src/lib/menu/actions"); repository = await import("../../src/lib/menu/repository"); directory = store.localDirectory();
});
afterAll(async () => {
  if (directory) {
    const resolved = await realpath(directory); const parent = await realpath(path.join(process.cwd(), ".local"));
    if (path.dirname(resolved) !== parent || !path.basename(resolved).startsWith("unit-menu-")) throw new Error("Unsafe test cleanup path");
    await rm(resolved, { recursive: true });
  }
  vi.unstubAllEnvs();
});
describe("local menu administration", { concurrent: false }, () => {
  it("requires admin access for reads and every mutation before processing input", async () => {
    await expect(repository.adminMenu()).rejects.toThrow("unauthorized");
    expect(await actions.saveMenuCategoryAction(null)).toEqual({ ok: false, error: "unauthorized" });
    expect(await actions.saveMenuItemAction(payload({}))).toEqual({ ok: false, error: "unauthorized" });
    expect(await actions.menuCommandAction({ type: "import" })).toEqual({ ok: false, error: "unauthorized" });
    expect((await repository.publicMenu()).items).toHaveLength(188);
  });
  it("creates bilingual categories and items without changing owner credentials", async () => {
    const access = await import("../../src/lib/admin/access");
    state.cookies.set(access.LOCAL_COOKIE, (await store.localSignIn("menu-test-password", true, "admin@example.com"))!);
    const result = await actions.saveMenuCategoryAction(category);
    expect(result.ok).toBe(true); if (!result.ok) throw new Error(result.error);
    categoryId = result.menu.categories.find(entry => entry.nameTr === category.nameTr)!.id;
    const saved = await actions.saveMenuItemAction(payload({ ...item, categoryId }));
    expect(saved.ok).toBe(true); if (!saved.ok) throw new Error(saved.error);
    itemId = saved.menu.items.find(entry => entry.nameTr === item.nameTr)!.id;
    expect((await repository.publicMenu()).items.find(entry => entry.id === itemId)).toMatchObject({ nameEn: item.nameEn, descriptionEn: item.descriptionEn, variants: item.variants });
    expect((await store.readLocalStore()).owner!.sessions).toHaveLength(1);
    expect((await store.readLocalStore()).events).toEqual([]);
    expect(await readFile(path.join(directory, "events.json"), "utf8")).not.toContain("menu-test-password");
  });
  it("requires prices and translated names and rejects unknown categories", async () => {
    expect(await actions.saveMenuItemAction(payload({ ...item, categoryId, variants: [] }))).toMatchObject({ ok: false, error: "invalid" });
    expect(await actions.saveMenuItemAction(payload({ ...item, categoryId, nameEn: "" }))).toMatchObject({ ok: false, error: "invalid" });
    expect(await actions.saveMenuItemAction(payload({ ...item, categoryId: "90000000-0000-4000-8000-000000000001" }))).toMatchObject({ ok: false, error: "missing" });
  });
  it("discards legacy image fields and ignores an old upload on save", async () => {
    const saved = (await repository.adminMenu()).items.find(entry => entry.id === itemId)!;
    const file = path.join(directory, "events.json");
    const raw = JSON.parse(await readFile(file, "utf8"));
    const imageUrl = "/api/local-posters/80000000-0000-4000-8000-000000000001.png";
    raw.menu.items.find((entry: { id: string }) => entry.id === itemId).imageUrl = imageUrl;
    await writeFile(file, JSON.stringify(raw), "utf8");
    const publicItem = (await repository.publicMenu()).items.find(entry => entry.id === itemId);
    expect(publicItem).toEqual(saved);
    expect((await repository.adminMenu()).items.find(entry => entry.id === itemId)).toEqual(saved);

    const updated = await actions.saveMenuItemAction(payload({ ...saved, imageUrl }, new File(["legacy"], "dish.png", { type: "image/png" })));
    expect(updated.ok).toBe(true); if (!updated.ok) throw new Error(updated.error);
    expect(updated.menu.items.find(entry => entry.id === itemId)).toMatchObject({ version: saved.version + 1, variants: saved.variants });
    expect(JSON.stringify(JSON.parse(await readFile(file, "utf8")).menu.items)).not.toContain('"imageUrl"');
    expect(await readdir(directory)).not.toContain("posters");
  });
  it("hides and restores items and categories immediately in public data", async () => {
    let current = (await repository.adminMenu()).items.find(entry => entry.id === itemId)!;
    expect(await actions.menuCommandAction({ type: "visibility", entity: "item", id: itemId, version: current.version, visible: false })).toMatchObject({ ok: true });
    expect((await repository.publicMenu()).items.some(entry => entry.id === itemId)).toBe(false);
    current = (await repository.adminMenu()).items.find(entry => entry.id === itemId)!;
    expect(await actions.menuCommandAction({ type: "visibility", entity: "item", id: itemId, version: current.version, visible: true })).toMatchObject({ ok: true });
    expect(await actions.menuCommandAction({ type: "visibility", entity: "category", id: categoryId, version: 1, visible: false })).toMatchObject({ ok: true });
    expect((await repository.publicMenu()).items.some(entry => entry.id === itemId)).toBe(false);
    expect(await actions.menuCommandAction({ type: "visibility", entity: "category", id: categoryId, version: 2, visible: true })).toMatchObject({ ok: true });
    expect((await repository.publicMenu()).items.some(entry => entry.id === itemId)).toBe(true);
  });
  it("edits prices and descriptions, prevents stale writes and unsafe category deletion", async () => {
    const current = (await repository.adminMenu()).items.find(entry => entry.id === itemId)!;
    expect(await actions.saveMenuItemAction(payload({ ...current, variants: [{ labelTr: "Porsiyon", labelEn: "Serving", priceKurus: 65000 }], descriptionTr: "Yeni açıklama" }))).toMatchObject({ ok: true });
    expect((await repository.publicMenu()).items.find(entry => entry.id === itemId)).toMatchObject({ variants: [{ priceKurus: 65000 }], descriptionTr: "Yeni açıklama" });
    expect(await actions.saveMenuItemAction(payload(current))).toMatchObject({ ok: false, error: "conflict" });
    expect(await actions.menuCommandAction({ type: "delete", entity: "category", id: categoryId, version: 3 })).toMatchObject({ ok: false, error: "categoryNotEmpty" });
    expect(await actions.menuCommandAction({ type: "delete", entity: "item", id: itemId, version: current.version + 1 })).toMatchObject({ ok: true });
    expect(await actions.menuCommandAction({ type: "delete", entity: "category", id: categoryId, version: 3 })).toMatchObject({ ok: true });
    expect((await repository.publicMenu()).items.some(entry => entry.id === itemId)).toBe(false);
  });
  it("creates main categories with uploaded images, links subcategories, and protects non-empty deletion", async () => {
    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
    const form = new FormData();
    form.set("mainCategory", JSON.stringify({ group: "food", nameTr: "Yeni Ana Kategori", nameEn: "New Main Category", imageUrl: "", visible: true }));
    form.set("image", new File([pngBytes], "hero.png", { type: "image/png" }));
    const created = await actions.saveMenuMainCategoryAction(form);
    expect(created.ok).toBe(true); if (!created.ok) throw new Error(created.error);
    const mainCat = created.menu.mainCategories.find(entry => entry.nameTr === "Yeni Ana Kategori")!;
    expect(mainCat.imageUrl).toMatch(/^\/api\/local-posters\/[a-f0-9-]+\.png$/);

    const subResult = await actions.saveMenuCategoryAction({ ...category, nameTr: "Bağlı Alt Kategori", mainCategoryId: mainCat.id });
    expect(subResult.ok).toBe(true); if (!subResult.ok) throw new Error(subResult.error);
    const subCat = subResult.menu.categories.find(entry => entry.nameTr === "Bağlı Alt Kategori")!;
    expect(subCat.mainCategoryId).toBe(mainCat.id);

    expect(await actions.menuCommandAction({ type: "delete", entity: "mainCategory", id: mainCat.id, version: mainCat.version })).toMatchObject({ ok: false, error: "mainCategoryNotEmpty" });
    expect(await actions.menuCommandAction({ type: "delete", entity: "category", id: subCat.id, version: subCat.version })).toMatchObject({ ok: true });
    expect(await actions.menuCommandAction({ type: "delete", entity: "mainCategory", id: mainCat.id, version: mainCat.version })).toMatchObject({ ok: true });
  });
  it("imports the source once into an empty store and refuses to overwrite it", async () => {
    expect(await actions.menuCommandAction({ type: "import" })).toMatchObject({ ok: false, error: "notEmpty" });
    await store.changeLocalStore(data => { data.menu = { mainCategories: [], categories: [], items: [] }; });
    expect(await actions.menuCommandAction({ type: "import" })).toMatchObject({ ok: true });
    expect((await repository.adminMenu()).items).toHaveLength(194);
    expect((await repository.publicMenu()).items).toHaveLength(188);
    expect(await actions.menuCommandAction({ type: "import" })).toMatchObject({ ok: false, error: "notEmpty" });
    state.cookies.clear();
    expect(await actions.menuCommandAction({ type: "import" })).toMatchObject({ ok: false, error: "unauthorized" });
  });
});
