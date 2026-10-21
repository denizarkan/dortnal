import source from "./source-menu.json";
import { categoryInputSchema, itemInputSchema, type MenuState } from "./model";

export function createSourceMenu(): MenuState {
  const createdAt = "2026-10-19T00:00:00.000Z";
  const menu: MenuState = { categories: [], items: [] };
  source.forEach((category, categoryIndex) => {
    const categoryId = category.id;
    menu.categories.push({ ...categoryInputSchema.parse(category), id: categoryId, sortOrder: categoryIndex, version: 1, createdAt, updatedAt: createdAt });
    category.items.forEach((item, itemIndex) => {
      menu.items.push({ ...itemInputSchema.parse({ ...item, categoryId, imageUrl: "", visible: true, variants: item.variants.map(option => ({ labelTr: option.labelTr, labelEn: option.labelEn, priceKurus: Math.round(option.price * 100) })), extras: item.extras.map(option => ({ labelTr: option.labelTr, labelEn: option.labelEn, priceKurus: Math.round(option.price * 100) })) }), id: item.id, sortOrder: itemIndex, version: 1, createdAt, updatedAt: createdAt });
    });
  });
  return menu;
}
