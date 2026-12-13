export type DefaultMainCategory = {
  id: string;
  slug: string;
  group: "food" | "drinks";
  nameTr: string;
  nameEn: string;
  imageUrl: string;
  memberNames: string[];
  notesAtEnd?: boolean;
  englishTitle?: boolean;
};

export const categoryAliases = new Map<string, string>([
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

export const defaultMainCategories: DefaultMainCategory[] = [
  { id: "20000000-0000-4000-8000-000000000001", slug: "girizgah", group: "food", nameTr: "Girizgah", nameEn: "Prelude", imageUrl: "/assets/images/dortnal_food_07.avif", memberNames: ["Soğuk Mezeler"] },
  { id: "20000000-0000-4000-8000-000000000002", slug: "paralel-kurgu", group: "food", nameTr: "Paralel Kurgu", nameEn: "Parallel Cut", imageUrl: "/assets/images/dortnal_food_08.avif", memberNames: ["Bahçeden", "Eşlikçiler"] },
  { id: "20000000-0000-4000-8000-000000000003", slug: "sicak-bir-fragman", group: "food", nameTr: "Sıcak Bir Fragman", nameEn: "A Hot Trailer", imageUrl: "/assets/images/dortnal_food_01.avif", memberNames: ["Atıştırmalık", "Ara Sıcak"] },
  { id: "20000000-0000-4000-8000-000000000004", slug: "ana-sahne", group: "food", nameTr: "Ana Sahne", nameEn: "Main Scene", imageUrl: "/assets/images/dortnal_food_02.avif", memberNames: ["Odun Ateşinde"] },
  { id: "20000000-0000-4000-8000-000000000005", slug: "gise-rekortmeni", group: "food", nameTr: "Gişe Rekortmeni", nameEn: "Box Office Hit", imageUrl: "/assets/images/dortnal_food_03.avif", memberNames: ["Taş Fırında Pizza"] },
  { id: "20000000-0000-4000-8000-000000000006", slug: "selam-tatlim", group: "food", nameTr: "Selam Tatlım!", nameEn: "Hello, Sweetheart!", imageUrl: "/assets/images/dortnal_food_10.png", memberNames: ["Tatlı & Meyve"] },
  { id: "20000000-0000-4000-8000-000000000007", slug: "antrakt", group: "drinks", nameTr: "Antrakt", nameEn: "Intermission", imageUrl: "", memberNames: ["Sıcak İçecekler", "Soğuk İçecekler", "Taze Hazırlanan İçecekler"] },
  { id: "20000000-0000-4000-8000-000000000008", slug: "yakin-plan", group: "drinks", nameTr: "Yakın Plan", nameEn: "Close-Up", imageUrl: "", memberNames: ["Taze Fıçı Biralar", "Şişe Bira"] },
  { id: "20000000-0000-4000-8000-000000000009", slug: "kult-kokteyller", group: "drinks", nameTr: "Kült Kokteyller", nameEn: "Cult Classics", imageUrl: "/assets/images/dortnal_main_14.avif", memberNames: ["Cult Cocktails"] },
  { id: "20000000-0000-4000-8000-00000000000a", slug: "uzun-metraj", group: "drinks", nameTr: "Uzun Metraj", nameEn: "Feature Film", imageUrl: "", memberNames: ["Rakılar"] },
  { id: "20000000-0000-4000-8000-00000000000b", slug: "kisa-film", group: "drinks", nameTr: "Kısa Film", nameEn: "Short Film", imageUrl: "", memberNames: ["Shots", "Gin", "Vodka"] },
  { id: "20000000-0000-4000-8000-00000000000c", slug: "directors-cut", group: "drinks", nameTr: "Director's Cut", nameEn: "Director's Cut", imageUrl: "", memberNames: ["Smoky & Peaty", "Japanese Whisky", "Single Malts Scotch", "Blended Scotch", "Bourbon & Tennessee", "Cognac"], notesAtEnd: true, englishTitle: true },
  { id: "20000000-0000-4000-8000-00000000000d", slug: "kirmizi-hali", group: "drinks", nameTr: "Kırmızı Halı", nameEn: "Red Carpet", imageUrl: "", memberNames: ["Kırmızı Şaraplar"] },
  { id: "20000000-0000-4000-8000-00000000000e", slug: "beyaz-perde", group: "drinks", nameTr: "Beyaz Perde", nameEn: "Silver Screen", imageUrl: "", memberNames: ["Beyaz Şaraplar", "Rose & Blush", "Köpüren"], notesAtEnd: true },
];

export const defaultMainCategoryById = new Map(defaultMainCategories.map(entry => [entry.id, entry]));

export function defaultMainCategoryForCategoryName(group: "food" | "drinks", nameTr: string): string | null {
  const canonical = categoryAliases.get(nameTr) ?? nameTr;
  const match = defaultMainCategories.find(entry => entry.group === group && entry.memberNames.includes(canonical));
  return match?.id ?? null;
}
