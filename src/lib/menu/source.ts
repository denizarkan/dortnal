import source from "./source-menu.json";
import { defaultMainCategoryForCategoryName } from "./default-main-categories";
import { categoryInputSchema, createDefaultMainCategories, itemInputSchema, type MenuState } from "./model";

export function createSourceMenu(): MenuState {
  const createdAt = "2026-10-19T00:00:00.000Z";
  const mainCategories = createDefaultMainCategories(createdAt);
  const menu: MenuState = { mainCategories, categories: [], items: [] };
  source.forEach((category, categoryIndex) => {
    const categoryId = category.id;
    const mainCategoryId = defaultMainCategoryForCategoryName(category.group as "food" | "drinks", category.nameTr);
    menu.categories.push({ ...categoryInputSchema.parse({ ...category, mainCategoryId }), id: categoryId, sortOrder: categoryIndex, version: 1, createdAt, updatedAt: createdAt });
    category.items.forEach((item, itemIndex) => {
      menu.items.push({ ...itemInputSchema.parse({ ...item, categoryId, visible: true, variants: item.variants.map(option => ({ labelTr: option.labelTr, labelEn: option.labelEn, priceKurus: Math.round(option.price * 100) })), extras: item.extras.map(option => ({ labelTr: option.labelTr, labelEn: option.labelEn, priceKurus: Math.round(option.price * 100) })) }), id: item.id, sortOrder: itemIndex, version: 1, createdAt, updatedAt: createdAt });
    });
  });

  for (const mc of menu.mainCategories) {
    const linked = menu.categories.filter(category => category.mainCategoryId === mc.id);
    const collect = (field: "descriptionTr" | "descriptionEn") => {
      const seen = new Set<string>();
      const parts: string[] = [];
      for (const category of linked) {
        const value = category[field].trim();
        const key = value.replace(/\s+/g, " ");
        if (!key || seen.has(key)) continue;
        seen.add(key);
        parts.push(value);
      }
      return parts.join("\n\n");
    };
    mc.descriptionTr = collect("descriptionTr");
    mc.descriptionEn = collect("descriptionEn");
  }

  return menu;
}
