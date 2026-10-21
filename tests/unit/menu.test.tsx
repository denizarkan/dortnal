import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import tr from "../../src/i18n/locales/tr.json";
import en from "../../src/i18n/locales/en.json";
import { MenuBrowser } from "../../src/components/site/menu-browser";
import { createSourceMenu } from "../../src/lib/menu/source";
import { applyMenuMutation } from "../../src/lib/menu/mutations";
import { categoryInputSchema, itemInputSchema, menuText, publicMenuState } from "../../src/lib/menu/model";

const now = "2026-10-17T12:00:00.000Z";
const id = "80000000-0000-4000-8000-000000000001";
describe("menu content and validation", () => {
  it("imports all supplied categories, items and prices in both languages", () => {
    const menu = createSourceMenu();
    expect(menu.categories).toHaveLength(29); expect(menu.items).toHaveLength(194);
    expect(menu.items.flatMap(item => item.variants)).toHaveLength(258);
    for (const category of menu.categories) expect(categoryInputSchema.safeParse(category).success).toBe(true);
    for (const item of menu.items) {
      expect(itemInputSchema.safeParse(item).success, item.nameTr).toBe(true);
      expect(menu.categories.some(category => category.id === item.categoryId)).toBe(true);
      expect(item.imageUrl).toBe("");
      for (const option of item.variants) expect(option.priceKurus).toBeGreaterThan(0);
    }
    expect(new Set([...menu.categories, ...menu.items].map(record => record.id)).size).toBe(223);
    expect(menu.items.find(item => item.nameTr === "Kızarmış Peynir")!.variants[0].priceKurus).toBe(45000);
  });
  it("keeps PDF serving sizes separate and excludes unavailable products and sizes", () => {
    const menu = createSourceMenu();
    const find = (name: string) => menu.items.find(item => item.nameTr === name)!;
    expect(find("Müzeyyen").id).toBe("10000000-0000-4000-8000-0000000003e9");
    expect(find("Kızarmış Peynir").categoryId).toBe(menu.categories.find(category => category.nameTr === "Ara Sıcak")!.id);
    expect(find("Haku Vodka").variants.map(option => [option.labelTr, option.priceKurus])).toEqual([["6 cl", 80000], ["12 cl", 150000]]);
    expect(find("Courvoisier VS").variants.map(option => option.labelTr)).toEqual(["3 cl", "6 cl", "70 cl"]);
    expect(find("Courvoisier XO").variants.at(-1)!.priceKurus).toBe(2250000);
    expect(find("Carlsberg").variants).toEqual([{ labelTr: "50 cl", labelEn: "50 cl", priceKurus: 34000 }]);
    expect(find("Meyve Tabağı").variants.map(option => option.priceKurus)).toEqual([45000, 75000]);
    expect(find("Ice Latte").extras[0].priceKurus).toBe(8000);
    expect(find("Soğuk Et & Peynir Tabağı").extras[0].priceKurus).toBe(25000);
    expect(find("İtalyan İşi").descriptionTr).toContain("kuzu cotto");
    expect(find("Roka Salata").descriptionTr).toContain("susam");
    expect(find("Dublör").descriptionTr).toContain("alkolsüz");
    for (const removed of ["Barbekü Tavuk", "Kuzu Pirzola", "Amores Perros", "Fakat Müzeyyen Bu Derin Bir Tutku", "Dana Tomahawk", "Ciğer Şiş"])
      expect(menu.items.some(item => item.nameTr === removed), removed).toBe(false);
    const glasses = menu.categories.find(category => category.nameTr === "Kadeh Şaraplar")!;
    const glassWines = menu.items.filter(item => item.categoryId === glasses.id);
    expect(glassWines).toHaveLength(6);
    expect(glassWines.every(item => item.variants.length === 1 && item.variants[0].labelTr === "15 cl")).toBe(true);
    const conUnPar = menu.items.filter(item => item.nameTr === "Con Un Par");
    expect(conUnPar).toHaveLength(2);
    expect(conUnPar.map(item => item.variants[0].priceKurus).sort((a, b) => a - b)).toEqual([45000, 200000]);
  });
  it("requires a price and bilingual labels for multiple sizes and extras", () => {
    const item = createSourceMenu().items[0];
    expect(itemInputSchema.safeParse({ ...item, variants: [] }).success).toBe(false);
    for (const priceKurus of [null, -1, NaN, 0.5, 100000001]) expect(itemInputSchema.safeParse({ ...item, variants: [{ labelTr: "", labelEn: "", priceKurus }] }).success).toBe(false);
    expect(itemInputSchema.safeParse({ ...item, variants: [{ labelTr: "", labelEn: "", priceKurus: 50000 }] }).success).toBe(true);
    expect(itemInputSchema.safeParse({ ...item, variants: [{ labelTr: "Porsiyon", labelEn: "", priceKurus: 50000 }] }).success).toBe(false);
    expect(itemInputSchema.safeParse({ ...item, variants: [{ labelTr: "Kadeh", labelEn: "", priceKurus: 50000 }, { labelTr: "Şişe", labelEn: "Bottle", priceKurus: 100000 }] }).success).toBe(false);
    expect(itemInputSchema.safeParse({ ...item, extras: [{ labelTr: "Peynir", labelEn: "", priceKurus: 5000 }] }).success).toBe(false);
    expect(itemInputSchema.safeParse({ ...item, nameEn: " " }).success).toBe(false);
  });
  it("accepts safe uploaded images and rejects videos, scripts and remote URLs", () => {
    const item = createSourceMenu().items[0];
    for (const imageUrl of ["/api/local-posters/80000000-0000-4000-8000-000000000001.png", "/assets/images/menu/dish.avif", "https://test.public.blob.vercel-storage.com/events/image.jpg"]) expect(itemInputSchema.safeParse({ ...item, imageUrl }).success).toBe(true);
    for (const imageUrl of ["javascript:alert(1)", "/assets/images/../secret.jpg", "https://example.com/photo.jpg", "/api/local-posters/80000000-0000-4000-8000-000000000001.mp4"]) expect(itemInputSchema.safeParse({ ...item, imageUrl }).success).toBe(false);
  });
  it("hides categories with their items and retains independent item visibility", () => {
    const menu = createSourceMenu();
    const category = menu.categories[0]; const item = menu.items.find(item => item.categoryId === category.id)!;
    item.visible = false; category.visible = false;
    const hidden = publicMenuState(menu);
    expect(hidden.categories.some(entry => entry.id === category.id)).toBe(false);
    expect(hidden.items.some(entry => entry.categoryId === category.id)).toBe(false);
    category.visible = true;
    expect(publicMenuState(menu).items.some(entry => entry.id === item.id)).toBe(false);
    item.visible = true;
    expect(publicMenuState(menu).items.some(entry => entry.id === item.id)).toBe(true);
  });
  it.each(["tr", "en"] as const)("renders localized names, prices and complete descriptions in %s", locale => {
    const menu = createSourceMenu();
    const item = menu.items[0];
    item.descriptionTr = "Tam açıklama <script>alert(1)</script>"; item.descriptionEn = "Complete description <script>alert(1)</script>";
    const output = renderToStaticMarkup(<NextIntlClientProvider locale={locale} messages={locale === "en" ? en : tr} timeZone="Europe/Istanbul"><MenuBrowser menu={publicMenuState(menu)} locale={locale} /></NextIntlClientProvider>);
    expect(output).toContain(menuText(item, locale).name);
    expect(output).toContain(locale === "en" ? "Complete description &lt;script&gt;" : "Tam açıklama &lt;script&gt;");
    expect(output).not.toContain("<script>");
    expect(output).toContain('role="tab"'); expect(output).toContain('role="tabpanel"');
    expect(output).toContain(locale === "en" ? "Food" : "Yemekler");
    const titles = locale === "en" ? ["Cult Cocktails", "Shots", "Gin", "Vodka", "Cognac"] : ["Kült Kokteyller", "Shotlar", "Cinler", "Votkalar", "Konyaklar"];
    const headings = [...output.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/g)].map(match => match[1]);
    expect(headings).toEqual(expect.arrayContaining(titles));
    expect(output).toContain("500");
    expect(output).toContain("/assets/menus/menu-allergens-nutrition.pdf");
    expect(output).toContain(locale === "en" ? "allergies" : "Alerjileriniz");
  });
});

describe("menu mutations", () => {
  it("protects edits against stale versions and preserves the original snapshot", () => {
    const menu = createSourceMenu(); const item = menu.items[0];
    const next = applyMenuMutation(menu, { type: "saveItem", input: { ...item, nameTr: "Yeni ad" }, id: item.id, version: 1 }, now, id);
    expect(next.items.find(entry => entry.id === item.id)).toMatchObject({ nameTr: "Yeni ad", version: 2 });
    expect(menu.items[0].nameTr).toBe(item.nameTr);
    expect(() => applyMenuMutation(next, { type: "visibility", entity: "item", id: item.id, version: 1, visible: false }, now, id)).toThrow("conflict");
    expect(() => applyMenuMutation(next, { type: "saveItem", input: { ...item, categoryId: id } }, now, id)).toThrow("missing");
  });
  it("reorders only within the item's category or category's group", () => {
    const menu = createSourceMenu(); const category = menu.categories[0];
    const peers = menu.items.filter(item => item.categoryId === category.id); const [first, second] = peers;
    const next = applyMenuMutation(menu, { type: "move", entity: "item", id: first.id, version: 1, direction: 1 }, now, id);
    expect(publicMenuState(next).items.filter(item => item.categoryId === category.id).slice(0, 2).map(item => item.id)).toEqual([second.id, first.id]);
    expect(next.items.find(item => item.id === second.id)!.version).toBe(2);
    expect(next.items.filter(item => item.categoryId !== category.id)).toEqual(menu.items.filter(item => item.categoryId !== category.id));
    const food = menu.categories.filter(category => category.group === "food");
    expect(applyMenuMutation(menu, { type: "move", entity: "category", id: food[0].id, version: 1, direction: -1 }, now, id)).toEqual(menu);
    const moved = applyMenuMutation(menu, { type: "move", entity: "category", id: food[0].id, version: 1, direction: 1 }, now, id);
    expect(publicMenuState(moved).categories.filter(category => category.group === "food")[0].id).toBe(food[1].id);
  });
  it("requires categories to be empty before deletion and appends moved items", () => {
    const menu = createSourceMenu(); const category = menu.categories[0]; const item = menu.items[0];
    expect(() => applyMenuMutation(menu, { type: "delete", entity: "category", id: category.id, version: 1 }, now, id)).toThrow("categoryNotEmpty");
    const target = menu.categories[1];
    const moved = applyMenuMutation(menu, { type: "saveItem", id: item.id, version: 1, input: { ...item, categoryId: target.id } }, now, id);
    const peers = publicMenuState(moved).items.filter(entry => entry.categoryId === target.id);
    expect(peers.at(-1)!.id).toBe(item.id);
    const empty = applyMenuMutation(menu, { type: "saveCategory", input: { ...category, nameTr: "Yeni kategori" } }, now, id);
    expect(applyMenuMutation(empty, { type: "delete", entity: "category", id, version: 1 }, now, id).categories).toHaveLength(menu.categories.length);
  });
  it("imports only into an empty menu, so import cannot overwrite admin changes", () => {
    expect(applyMenuMutation({ categories: [], items: [] }, { type: "import" }, now, id).items).toHaveLength(194);
    expect(() => applyMenuMutation(createSourceMenu(), { type: "import" }, now, id)).toThrow("notEmpty");
  });
});
