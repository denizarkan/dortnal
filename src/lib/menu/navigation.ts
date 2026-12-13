import { categoryAliases, defaultMainCategories, defaultMainCategoryById } from "./default-main-categories";
import { menuText, type MenuCategory, type MenuMainCategory } from "./model";

const drinkLabels = new Set(["Cult Cocktails", "Shots", "Gin", "Vodka", "Cognac"]);
const englishDrinkNames = new Set([
  ...drinkLabels,
  "Smoky & Peaty",
  "Japanese Whisky",
  "Single Malts Scotch",
  "Blended Scotch",
  "Bourbon & Tennessee",
  "Rose & Blush",
]);

export function menuCategoryName(category: MenuCategory, locale: string) {
  const name = categoryAliases.get(category.nameTr) ?? category.nameTr;
  return category.group === "drinks" && drinkLabels.has(name) ? name : menuText(category, locale).name;
}

export function menuCategoryLanguage(category: MenuCategory, locale: string) {
  const name = categoryAliases.get(category.nameTr) ?? category.nameTr;
  return locale === "en" || (category.group === "drinks" && englishDrinkNames.has(name)) ? "en" : "tr";
}

export type MenuSection = {
  id: string;
  name: string;
  description?: string;
  language: "tr" | "en";
  categories: MenuCategory[];
  grouped: boolean;
  imageUrl?: string;
  notesAtEnd?: boolean;
};

// Pass only categories with visible items so search results never produce empty links.
export function createMenuSections(
  categories: MenuCategory[],
  group: MenuCategory["group"],
  locale: string,
  mainCategories?: MenuMainCategory[],
): MenuSection[] {
  const available = categories.filter(category => category.group === group);
  const assigned = new Set<string>();
  const sections: MenuSection[] = [];

  if (mainCategories) {
    const groupMains = mainCategories
      .filter(mc => mc.group === group)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

    for (const mc of groupMains) {
      const defaultMeta = defaultMainCategoryById.get(mc.id);
      const members = available
        .filter(category => category.mainCategoryId === mc.id)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
      if (!members.length) continue;
      for (const category of members) assigned.add(category.id);
      sections.push({
        id: `category-group-${defaultMeta?.slug ?? mc.id}`,
        name: locale === "en" ? mc.nameEn : mc.nameTr,
        description: locale === "en" ? mc.descriptionEn : mc.descriptionTr,
        language: locale === "en" || defaultMeta?.englishTitle ? "en" : "tr",
        categories: members,
        grouped: true,
        imageUrl: mc.imageUrl || undefined,
        notesAtEnd: defaultMeta?.notesAtEnd,
      });
    }
  } else {
    for (const section of defaultMainCategories.filter(entry => entry.group === group)) {
      const members = section.memberNames.flatMap(name => available.filter(
        category => (categoryAliases.get(category.nameTr) ?? category.nameTr) === name
      ));
      if (!members.length) continue;
      for (const category of members) assigned.add(category.id);
      sections.push({
        id: `category-group-${section.slug}`,
        name: locale === "en" ? section.nameEn : section.nameTr,
        language: locale === "en" || section.englishTitle ? "en" : "tr",
        categories: members,
        grouped: true,
        imageUrl: section.imageUrl || undefined,
        notesAtEnd: section.notesAtEnd,
      });
    }
  }

  for (const category of available) {
    if (assigned.has(category.id)) continue;
    sections.push({
      id: `category-${category.id}`,
      name: menuCategoryName(category, locale),
      language: menuCategoryLanguage(category, locale),
      categories: [category],
      grouped: false,
    });
  }

  return sections;
}
