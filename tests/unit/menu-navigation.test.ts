import { describe, expect, it } from "vitest";
import { createMenuNavigation } from "../../src/lib/menu/navigation";
import { createSourceMenu } from "../../src/lib/menu/source";

describe("menu category navigation", () => {
  it("combines only the requested drinks links while preserving every section", () => {
    const menu = createSourceMenu();
    const categories = menu.categories.filter(category => category.group === "drinks");
    const original = structuredClone(categories);
    const links = createMenuNavigation(categories, "tr");
    for (const [name, count] of [["Alkolsüz İçecekler", 3], ["Biralar", 2], ["Viskiler", 5], ["Şaraplar", 5]] as const) {
      const matches = links.filter(link => link.name === name);
      expect(matches).toHaveLength(1);
      expect(matches[0].categoryIds).toHaveLength(count);
      expect(matches[0].targetId).toBe(matches[0].categoryIds[0]);
    }
    expect(links.flatMap(link => link.categoryIds).sort()).toEqual(categories.map(category => category.id).sort());
    expect(links.map(link => link.name)).toEqual(expect.arrayContaining(["Kült Kokteyller", "Shotlar", "Cinler", "Votkalar", "Konyaklar"]));
    expect(links.map(link => link.name)).not.toEqual(expect.arrayContaining(["Cult Cocktails", "Shots", "Gin", "Vodka", "Cognac"]));
    expect(links.some(link => link.name === "Rakılar")).toBe(true);
    expect(categories).toEqual(original);
  });

  it("targets the first remaining section when search hides other group members", () => {
    const categories = createSourceMenu().categories.filter(category => ["Taze Hazırlanan İçecekler", "Şişe Bira", "Blended Scotch", "Köpüren"].includes(category.nameTr));
    const links = createMenuNavigation(categories, "tr");
    expect(links.map(link => link.name)).toEqual(["Alkolsüz İçecekler", "Biralar", "Viskiler", "Şaraplar"]);
    expect(links.map(link => link.targetId)).toEqual(categories.map(category => category.id));
    expect(createMenuNavigation([], "tr")).toEqual([]);
  });

  it("localizes the grouped names and keeps food navigation separate", () => {
    const menu = createSourceMenu();
    const drinks = createMenuNavigation(menu.categories.filter(category => category.group === "drinks"), "en");
    expect(drinks.map(link => link.name)).toEqual(expect.arrayContaining(["Non-Alcoholic Drinks", "Beers", "Whiskies", "Wines", "Cult Cocktails", "Shots", "Gin", "Vodka", "Cognac"]));
    const food = menu.categories.filter(category => category.group === "food");
    expect(createMenuNavigation(food, "tr").map(link => link.name)).toEqual(food.map(category => category.nameTr));
  });
});
