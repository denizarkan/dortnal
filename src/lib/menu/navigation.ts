import { menuText, type MenuCategory } from "./model";

const drinkGroups = [
  { id: "non-alcoholic", nameTr: "Alkolsüz İçecekler", nameEn: "Non-Alcoholic Drinks", categories: ["Sıcak İçecekler", "Soğuk İçecekler", "Taze Hazırlanan İçecekler"] },
  { id: "beers", nameTr: "Biralar", nameEn: "Beers", categories: ["Taze Fıçı Biralar", "Şişe Bira"] },
  { id: "whiskies", nameTr: "Viskiler", nameEn: "Whiskies", categories: ["Smoky & Peaty", "Japanese Whisky", "Single Malts Scotch", "Blended Scotch", "Bourbon & Tennessee"] },
  { id: "wines", nameTr: "Şaraplar", nameEn: "Wines", categories: ["Kadeh Şaraplar", "Kırmızı Şaraplar", "Beyaz Şaraplar", "Rose & Blush", "Köpüren"] },
];

const drinkNavigationNames: Record<string, string> = {
  "Cult Cocktails": "Kült Kokteyller",
  "Shots": "Shotlar",
  "Gin": "Cinler",
  "Vodka": "Votkalar",
  "Cognac": "Konyaklar",
};

type MenuNavigationItem = {
  id: string;
  name: string;
  iconName: string;
  targetId: string;
  categoryIds: string[];
};

// Build from the visible search results so each link targets an existing section.
export function createMenuNavigation(categories: MenuCategory[], locale: string): MenuNavigationItem[] {
  const entries: MenuNavigationItem[] = [];
  for (const category of categories) {
    const group = category.group === "drinks" ? drinkGroups.find(group => group.categories.includes(category.nameTr)) : undefined;
    const id = group ? `drinks-${group.id}` : category.id;
    const existing = entries.find(entry => entry.id === id);
    if (existing) {
      existing.categoryIds.push(category.id);
      continue;
    }
    const name = menuText(category, locale).name;
    const navigationName = category.group === "drinks" && locale !== "en" ? drinkNavigationNames[category.nameTr] ?? name : name;
    entries.push({
      id,
      name: group ? locale === "en" ? group.nameEn : group.nameTr : navigationName,
      iconName: group?.nameTr ?? category.nameTr,
      targetId: category.id,
      categoryIds: [category.id],
    });
  }
  return entries;
}
