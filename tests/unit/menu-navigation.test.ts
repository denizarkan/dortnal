import { describe, expect, it } from "vitest";
import { publicMenuState } from "../../src/lib/menu/model";
import { createMenuSections, menuCategoryName } from "../../src/lib/menu/navigation";
import { createSourceMenu } from "../../src/lib/menu/source";

describe("menu category navigation", () => {
  it("orders food and drink groups and their subcategories by the public menu structure", () => {
    const { categories } = publicMenuState(createSourceMenu());
    const reversed = [...categories].reverse();
    const food = createMenuSections(reversed, "food", "tr");
    const drinks = createMenuSections(reversed, "drinks", "tr");
    const labels = (entries: typeof food) => entries.map(entry =>
      [entry.name, entry.categories.map(category => menuCategoryName(category, "tr"))]
    );
    expect(labels(food)).toEqual([
      ["Girizgah", ["Soğuk Mezeler"]],
      ["Paralel Kurgu", ["Bahçeden", "Eşlikçiler"]],
      ["Sıcak Bir Fragman", ["Atıştırmalık", "Ara Sıcak"]],
      ["Ana Sahne", ["Odun Ateşinde"]],
      ["Gişe Rekortmeni", ["Taş Fırında Pizza"]],
      ["Selam Tatlım!", ["Tatlı & Meyve"]],
    ]);
    expect(labels(drinks)).toEqual([
      ["Antrakt", ["Sıcak İçecekler", "Soğuk İçecekler", "Taze Hazırlanan İçecekler"]],
      ["Yakın Plan", ["Taze Fıçı Biralar", "Şişe Bira"]],
      ["Kült Kokteyller", ["Cult Cocktails"]],
      ["Uzun Metraj", ["Rakılar"]],
      ["Kısa Film", ["Shots", "Gin", "Vodka"]],
      ["Director's Cut", ["Smoky & Peaty", "Japanese Whisky", "Single Malts Scotch", "Blended Scotch", "Bourbon & Tennessee", "Cognac"]],
      ["Kırmızı Halı", ["Kırmızı Şaraplar"]],
      ["Beyaz Perde", ["Beyaz Şaraplar", "Rose & Blush", "Köpüren"]],
    ]);
  });

  it("keeps stable group anchors when search leaves a single matching subcategory", () => {
    const categories = createSourceMenu().categories.filter(category => ["Taze Hazırlanan İçecekler", "Şişe Bira", "Blended Scotch", "Köpüren"].includes(category.nameTr));
    const sections = createMenuSections(categories, "drinks", "tr");
    expect(sections.map(section => section.id)).toEqual(["category-group-antrakt", "category-group-yakin-plan", "category-group-directors-cut", "category-group-beyaz-perde"]);
    expect(sections.flatMap(section => section.categories)).toEqual(categories);
    expect(createMenuSections([], "drinks", "tr")).toEqual([]);
  });

  it("localizes the main names and retains links for additional admin categories", () => {
    const { categories } = publicMenuState(createSourceMenu());
    const extra = { ...categories[0], id: "new-category", nameTr: "Yeni", nameEn: "New Category" };
    const food = createMenuSections([...categories, extra], "food", "en");
    expect(food.map(section => section.name)).toEqual(["Prelude", "Parallel Cut", "A Hot Trailer", "Main Scene", "Box Office Hit", "Hello, Sweetheart!", "New Category"]);
    expect(food.at(-1)).toMatchObject({ id: "category-new-category", grouped: false, categories: [extra] });
  });

  it("omits wines by the glass and its items from the public menu only", () => {
    const menu = createSourceMenu();
    const glasses = menu.categories.find(category => category.nameTr === "Kadeh Şaraplar")!;
    const items = menu.items.filter(item => item.categoryId === glasses.id);
    const publicMenu = publicMenuState(menu);
    expect(items).toHaveLength(6);
    expect(menu.categories).toContain(glasses);
    expect(publicMenu.categories).not.toContain(glasses);
    expect(publicMenu.items.some(item => item.categoryId === glasses.id)).toBe(false);
  });
});
