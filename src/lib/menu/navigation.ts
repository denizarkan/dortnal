import { menuText, type MenuCategory } from "./model";

const menuSections = {
  food: [
    { id: "girizgah", tr: "Girizgah", en: "Prelude", names: ["Soğuk Mezeler"] },
    { id: "paralel-kurgu", tr: "Paralel Kurgu", en: "Parallel Cut", names: ["Bahçeden", "Eşlikçiler"] },
    { id: "sicak-bir-fragman", tr: "Sıcak Bir Fragman", en: "A Hot Trailer", names: ["Atıştırmalık", "Ara Sıcak"] },
    { id: "ana-sahne", tr: "Ana Sahne", en: "Main Scene", names: ["Odun Ateşinde"] },
    { id: "gise-rekortmeni", tr: "Gişe Rekortmeni", en: "Box Office Hit", names: ["Taş Fırında Pizza"] },
    { id: "selam-tatlim", tr: "Selam Tatlım!", en: "Hello, Sweetheart!", names: ["Tatlı & Meyve"] },
  ],
  drinks: [
    { id: "antrakt", tr: "Antrakt", en: "Intermission", names: ["Sıcak İçecekler", "Soğuk İçecekler", "Taze Hazırlanan İçecekler"] },
    { id: "yakin-plan", tr: "Yakın Plan", en: "Close-Up", names: ["Taze Fıçı Biralar", "Şişe Bira"] },
    { id: "kult-kokteyller", tr: "Kült Kokteyller", en: "Cult Classics", names: ["Cult Cocktails"] },
    { id: "uzun-metraj", tr: "Uzun Metraj", en: "Feature Film", names: ["Rakılar"] },
    { id: "kisa-film", tr: "Kısa Film", en: "Short Film", names: ["Shots", "Gin", "Vodka"] },
    { id: "directors-cut", tr: "Director's Cut", en: "Director's Cut", names: ["Smoky & Peaty", "Japanese Whisky", "Single Malts Scotch", "Blended Scotch", "Bourbon & Tennessee", "Cognac"], notesAtEnd: true, englishTitle: true },
    { id: "kirmizi-hali", tr: "Kırmızı Halı", en: "Red Carpet", names: ["Kırmızı Şaraplar"] },
    { id: "beyaz-perde", tr: "Beyaz Perde", en: "Silver Screen", names: ["Beyaz Şaraplar", "Rose & Blush", "Köpüren"], notesAtEnd: true },
  ],
};

const categoryAliases = new Map([
  ["Kült Kokteyller", "Cult Cocktails"],
  ["Shotlar", "Shots"],
  ["Cinler", "Gin"],
  ["Votkalar", "Vodka"],
  ["Konyaklar", "Cognac"],
  ["Single Malt Scotch", "Single Malts Scotch"],
  ["Rosé & Blush", "Rose & Blush"],
  ["Tatlı - Meyve", "Tatlı & Meyve"],
  ["Taze İçecekler", "Taze Hazırlanan İçecekler"],
]);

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

type MenuSection = {
  id: string;
  name: string;
  language: "tr" | "en";
  categories: MenuCategory[];
  grouped: boolean;
  notesAtEnd?: boolean;
};

// Pass only categories with visible items so search results never produce empty links.
export function createMenuSections(categories: MenuCategory[], group: MenuCategory["group"], locale: string): MenuSection[] {
  const available = categories.filter(category => category.group === group);
  const assigned = new Set<string>();
  const sections: MenuSection[] = [];

  for (const section of menuSections[group]) {
    const members = section.names.flatMap(name => available.filter(
      category => (categoryAliases.get(category.nameTr) ?? category.nameTr) === name
    ));
    if (!members.length) continue;
    for (const category of members) assigned.add(category.id);
    sections.push({
      id: `category-group-${section.id}`,
      name: locale === "en" ? section.en : section.tr,
      language: locale === "en" || ("englishTitle" in section && section.englishTitle) ? "en" : "tr",
      categories: members,
      grouped: true,
      notesAtEnd: "notesAtEnd" in section && section.notesAtEnd,
    });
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
