export type AllergenCode = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export type AllergenDefinition = {
  code: AllergenCode;
  tr: string;
  en: string;
  shortTr: string;
  shortEn: string;
  image: string;
};

export type AllergenItem = {
  nameTr: string;
  nameEn?: string;
  caloriesTr: string;
  caloriesEn?: string;
  allergens: AllergenCode[];
};

export type AllergenSection = {
  id: string;
  titleTr: string;
  titleEn: string;
  noteTr?: string;
  noteEn?: string;
  items: AllergenItem[];
};

export const ALLERGEN_LIST: AllergenDefinition[] = [
  { code: 1, tr: "Gluten içeren tahıllar ve bunların ürünleri", en: "Cereals containing gluten and products thereof", shortTr: "Gluten", shortEn: "Gluten", image: "/assets/images/allergens/01-gluten.jpg" },
  { code: 2, tr: "Kabuklular (Crustacea) ve bunların ürünleri", en: "Crustaceans and products thereof", shortTr: "Kabuklular", shortEn: "Crustaceans", image: "/assets/images/allergens/02-crustaceans.jpg" },
  { code: 3, tr: "Yumurta ve yumurta ürünleri", en: "Eggs and products thereof", shortTr: "Yumurta", shortEn: "Eggs", image: "/assets/images/allergens/03-eggs.jpg" },
  { code: 4, tr: "Süt ve süt ürünleri", en: "Milk and dairy products", shortTr: "Süt ürünü", shortEn: "Dairy", image: "/assets/images/allergens/04-dairy.jpg" },
  { code: 5, tr: "Balık ve balık ürünleri", en: "Fish and products thereof", shortTr: "Balık", shortEn: "Fish", image: "/assets/images/allergens/05-fish.jpg" },
  { code: 6, tr: "Hardal ve hardal ürünleri", en: "Mustard and products thereof", shortTr: "Hardal", shortEn: "Mustard", image: "/assets/images/allergens/06-mustard.jpg" },
  { code: 7, tr: "Yerfıstığı ve yerfıstığı ürünleri", en: "Peanuts and products thereof", shortTr: "Yerfıstığı", shortEn: "Peanuts", image: "/assets/images/allergens/07-peanuts.jpg" },
  { code: 8, tr: "Soya fasulyesi ve soya fasulyesi ürünleri", en: "Soybeans and products thereof", shortTr: "Soya", shortEn: "Soy", image: "/assets/images/allergens/08-soy.jpg" },
  { code: 9, tr: "Kereviz ve kereviz ürünleri", en: "Celery and products thereof", shortTr: "Kereviz", shortEn: "Celery", image: "/assets/images/allergens/09-celery.jpg" },
  { code: 10, tr: "Acı bakla ve acı bakla ürünleri", en: "Lupin and products thereof", shortTr: "Acı bakla", shortEn: "Lupin", image: "/assets/images/allergens/10-lupin.jpg" },
  { code: 11, tr: "Sert kabuklu meyveler ve bunların ürünleri", en: "Tree nuts and products thereof", shortTr: "Kuruyemiş", shortEn: "Tree nuts", image: "/assets/images/allergens/11-tree-nuts.jpg" },
  { code: 12, tr: "Kükürt dioksit ve sülfitler", en: "Sulphur dioxide and sulphites", shortTr: "Sülfitler", shortEn: "Sulphites", image: "/assets/images/allergens/12-sulphites.jpg" },
  { code: 13, tr: "Yumuşakçalar ve ürünleri", en: "Molluscs and products thereof", shortTr: "Yumuşakçalar", shortEn: "Molluscs", image: "/assets/images/allergens/13-molluscs.jpg" },
  { code: 14, tr: "Susam tohumu ve susam tohumu ürünleri", en: "Sesame seeds and products thereof", shortTr: "Susam", shortEn: "Sesame", image: "/assets/images/allergens/14-sesame.jpg" },
];

export const ALLERGEN_BY_CODE = new Map<AllergenCode, AllergenDefinition>(
  ALLERGEN_LIST.map(entry => [entry.code, entry]),
);

export const ALLERGEN_SECTIONS: AllergenSection[] = [
  {
    id: "girizgah",
    titleTr: "Girizgah (Soğuk Mezeler)",
    titleEn: "Prelude (Cold Meze)",
    items: [
      { nameTr: "Dilim Peynir (Ezine)", caloriesTr: "150 kcal", allergens: [4] },
      { nameTr: "Müzeyyen", caloriesTr: "ort. 250 kcal", caloriesEn: "avg. 250 kcal", allergens: [4, 14] },
      { nameTr: "Köz Patlıcan", caloriesTr: "ort. 100 kcal", caloriesEn: "avg. 100 kcal", allergens: [] },
      { nameTr: "Arpacık Soğan Mezesi", caloriesTr: "ort. 150 kcal", caloriesEn: "avg. 150 kcal", allergens: [4] },
      { nameTr: "Zeytinyağlı Enginar Kalbi", caloriesTr: "ort. 150 kcal", caloriesEn: "avg. 150 kcal", allergens: [] },
      { nameTr: "Humus", caloriesTr: "350 kcal", allergens: [14] },
      { nameTr: "Atom", caloriesTr: "ort. 200 kcal", caloriesEn: "avg. 200 kcal", allergens: [4] },
      { nameTr: "Kuru Biber", caloriesTr: "ort. 200 kcal", caloriesEn: "avg. 200 kcal", allergens: [4] },
      { nameTr: "Kuru Cacık", caloriesTr: "ort. 150 kcal", caloriesEn: "avg. 150 kcal", allergens: [4] },
      { nameTr: "Çiroz", caloriesTr: "ort. 200 kcal", caloriesEn: "avg. 200 kcal", allergens: [5] },
      { nameTr: "Turşu", caloriesTr: "ort. 40 kcal", caloriesEn: "avg. 40 kcal", allergens: [] },
      { nameTr: "Ortaya (5 Çeşit)", caloriesTr: "450–600 kcal", allergens: [4, 5, 14] },
    ],
  },
  {
    id: "bahceden-eslikciler",
    titleTr: "Bahçeden & Eşlikçiler",
    titleEn: "From the Garden & Accompaniments",
    items: [
      { nameTr: "Greek Salad", caloriesTr: "300–350 kcal", allergens: [4] },
      { nameTr: "Roka Salata", caloriesTr: "350–400 kcal", allergens: [4, 14] },
      { nameTr: "Narlı Salata", caloriesTr: "300 kcal", allergens: [11] },
      { nameTr: "Enginar & Burrata Salata", caloriesTr: "ort. 450 kcal", caloriesEn: "avg. 450 kcal", allergens: [4] },
      { nameTr: "Şarküteri Tabağı", caloriesTr: "ort. 700 kcal", caloriesEn: "avg. 700 kcal", allergens: [1, 4, 11] },
      { nameTr: "Dana Füme & Burrata", caloriesTr: "ort. 500 kcal", caloriesEn: "avg. 500 kcal", allergens: [4] },
      { nameTr: "Burrata Caprese", caloriesTr: "ort. 450 kcal", caloriesEn: "avg. 450 kcal", allergens: [4] },
      { nameTr: "Peynir & Meyve Tabağı", caloriesTr: "ort. 500 kcal", caloriesEn: "avg. 500 kcal", allergens: [4, 11] },
    ],
  },
  {
    id: "atistirmalik-ara-sicak",
    titleTr: "Atıştırmalık & Ara Sıcak",
    titleEn: "Snacks & Hot Starters",
    items: [
      { nameTr: "Parmesanlı Beybi Patates", caloriesTr: "ort. 350 kcal", caloriesEn: "avg. 350 kcal", allergens: [4] },
      { nameTr: "Sosis Tabağı (90 gr)", caloriesTr: "ort. 450 kcal", caloriesEn: "avg. 450 kcal", allergens: [] },
      { nameTr: "Sandviç Köfteli (200 gr)", caloriesTr: "ort. 650 kcal", caloriesEn: "avg. 650 kcal", allergens: [1] },
      { nameTr: "Sandviç Burratalı (150 gr)", caloriesTr: "ort. 550 kcal", caloriesEn: "avg. 550 kcal", allergens: [1, 4, 11] },
      { nameTr: "Sandviç Sosisli (90 gr)", caloriesTr: "ort. 550 kcal", caloriesEn: "avg. 550 kcal", allergens: [1] },
      { nameTr: "Karides (150 gr)", caloriesTr: "ort. 300 kcal", caloriesEn: "avg. 300 kcal", allergens: [2, 4, 12] },
      { nameTr: "Ciğer Şiş (120 gr)", caloriesTr: "ort. 250 kcal", caloriesEn: "avg. 250 kcal", allergens: [1] },
      { nameTr: "Pastırmalı Humus", caloriesTr: "ort. 450 kcal", caloriesEn: "avg. 450 kcal", allergens: [4, 14] },
      { nameTr: "Kızarmış Peynir (120 gr)", caloriesTr: "ort. 400 kcal", caloriesEn: "avg. 400 kcal", allergens: [4] },
      { nameTr: "Sıcak Ege Ot Tabağı", caloriesTr: "ort. 200 kcal", caloriesEn: "avg. 200 kcal", allergens: [4] },
      { nameTr: "Peynirli Mantar", caloriesTr: "ort. 250 kcal", caloriesEn: "avg. 250 kcal", allergens: [4] },
      { nameTr: "Kasap Sucuk (150 gr)", caloriesTr: "ort. 450 kcal", caloriesEn: "avg. 450 kcal", allergens: [1] },
    ],
  },
  {
    id: "odun-atesinde",
    titleTr: "Odun Ateşinde (Garnitürleri ile birlikte)",
    titleEn: "Wood-Fired (with sides)",
    items: [
      { nameTr: "Brisket (250 gr)", caloriesTr: "750 kcal", allergens: [4, 14] },
      { nameTr: "Köfte (200 gr)", caloriesTr: "650 kcal", allergens: [1, 4, 14] },
      { nameTr: "Antrikot (300 gr)", caloriesTr: "800 kcal", allergens: [] },
      { nameTr: "Dana Tomahawk (1000–1500 gr)", caloriesTr: "—", allergens: [] },
      { nameTr: "Kavurma (250 gr)", caloriesTr: "850 kcal", allergens: [] },
      { nameTr: "Lokum Bonfile (180 gr)", caloriesTr: "500 kcal", allergens: [4] },
      { nameTr: "Dana Şaşlık (180 gr)", caloriesTr: "500 kcal", allergens: [1, 4] },
      { nameTr: "Somon (180 gr)", caloriesTr: "450 kcal", allergens: [5] },
      { nameTr: "Levrek (400–600 gr)", caloriesTr: "350 kcal", allergens: [5] },
    ],
  },
  {
    id: "tas-firinda-pizza",
    titleTr: "Taş Fırında Pizza",
    titleEn: "Stone-Oven Pizza",
    items: [
      { nameTr: "Il Maestro E Margherita", caloriesTr: "800 kcal", allergens: [1, 4] },
      { nameTr: "La Dolce Vita", caloriesTr: "850 kcal", allergens: [1, 4] },
      { nameTr: "Sonsuzluk ve Bir Gün", caloriesTr: "900 kcal", allergens: [1, 4] },
      { nameTr: "Rüzgar Bizi Sürükleyecek", caloriesTr: "1100 kcal", allergens: [1, 4, 11] },
      { nameTr: "Alev Almış Bir Genç Kızın Portresi", caloriesTr: "1050 kcal", allergens: [1, 4, 11] },
      { nameTr: "Burjuvazinin Gizli Çekiciliği", caloriesTr: "1100 kcal", allergens: [1, 4] },
      { nameTr: "Selvi Boylum Al Yazmalım", caloriesTr: "1000 kcal", allergens: [1, 4] },
      { nameTr: "Arzunun Kanatları", caloriesTr: "1050 kcal", allergens: [1, 4] },
      { nameTr: "Bir Yaz Gecesi Rüyası", caloriesTr: "900 kcal", allergens: [1, 4, 11] },
      { nameTr: "Sadece Aşıklar Hayatta Kalır", caloriesTr: "750 kcal", allergens: [1, 4] },
    ],
  },
  {
    id: "selam-tatlim",
    titleTr: "Selam Tatlım (Tatlı & Meyve)",
    titleEn: "Hello, Sweetheart! (Dessert & Fruit)",
    items: [
      { nameTr: "Tiramisu", caloriesTr: "450 kcal", allergens: [1, 3, 4] },
      { nameTr: "Meyve Tabağı", caloriesTr: "150 kcal", allergens: [] },
      { nameTr: "Çikolatalı Pizza", caloriesTr: "750 kcal", allergens: [1, 4, 11] },
    ],
  },
  {
    id: "icecekler",
    titleTr: "İçecekler (Ortalama Değerler)",
    titleEn: "Drinks (Average Values)",
    items: [
      { nameTr: "Sütlü Sıcak Kahveler", nameEn: "Hot Milk Coffees", caloriesTr: "150 kcal", allergens: [4] },
      { nameTr: "Bitki Çayı / Türk Kahvesi / Espresso", nameEn: "Herbal Tea / Turkish Coffee / Espresso", caloriesTr: "3 kcal", allergens: [] },
      { nameTr: "Şarap & Şampanyalar (15 cl)", nameEn: "Wine & Champagne (15 cl)", caloriesTr: "130 kcal", allergens: [12] },
      { nameTr: "İmza Kokteyller", nameEn: "Signature Cocktails", caloriesTr: "250 kcal", allergens: [] },
      { nameTr: "Biralar (33 cl – 50 cl)", nameEn: "Beers (33 cl – 50 cl)", caloriesTr: "150–250 kcal", allergens: [1] },
      { nameTr: "Rakı / Sek İçkiler (Tek)", nameEn: "Rakı / Neat Spirits (Single)", caloriesTr: "100 kcal", allergens: [] },
      { nameTr: "Soğuk Meşrubatlar", nameEn: "Cold Soft Drinks", caloriesTr: "120 kcal", allergens: [] },
    ],
  },
];
