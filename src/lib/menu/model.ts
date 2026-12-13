import { z } from "zod";
import { defaultMainCategories, defaultMainCategoryForCategoryName } from "./default-main-categories";

const name = z.string().trim().min(1).max(180);
const description = z.string().trim().max(5000);
const wineByTheGlassCategoryId = "10000000-0000-4000-8000-00000000001d";
export const menuGroup = z.enum(["food", "drinks"]);
export function isMainCategoryImageUrl(value: string) {
  if (value === "") return true;
  if (/^\/api\/(?:local-posters|event-media)\/[a-f0-9-]+\.(png|jpg|webp)$/.test(value)) return true;
  if (/^\/assets\/images\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|avif)$/.test(value)) return true;
  return false;
}
export const mainCategoryInputSchema = z.object({
  group: menuGroup,
  nameTr: name,
  nameEn: name,
  descriptionTr: description.default(""),
  descriptionEn: description.default(""),
  imageUrl: z.string().trim().max(2048).refine(isMainCategoryImageUrl).default(""),
  visible: z.boolean(),
});
export const categoryInputSchema = z.object({
  group: menuGroup,
  mainCategoryId: z.uuid().nullable().optional().default(null),
  nameTr: name,
  nameEn: name,
  descriptionTr: description,
  descriptionEn: description,
  noteTr: description,
  noteEn: description,
  visible: z.boolean(),
});
export const priceOptionSchema = z.object({ labelTr: z.string().trim().max(180), labelEn: z.string().trim().max(180), priceKurus: z.number().int().min(0).max(100_000_000) });
export const itemInputSchema = z.object({
  categoryId: z.uuid(), nameTr: name, nameEn: name, descriptionTr: description, descriptionEn: description,
  visible: z.boolean(),
  variants: z.array(priceOptionSchema).min(1).max(20), extras: z.array(priceOptionSchema).max(20),
}).refine(item => item.variants.every(option => option.labelTr && option.labelEn || item.variants.length === 1 && !option.labelTr && !option.labelEn), { path: ["variants"], message: "labelsRequired" })
  .refine(item => item.extras.every(option => option.labelTr && option.labelEn), { path: ["extras"], message: "labelsRequired" });
export type MenuMainCategoryInput = z.infer<typeof mainCategoryInputSchema>;
export type MenuCategoryInput = z.infer<typeof categoryInputSchema>;
export type MenuItemInput = z.infer<typeof itemInputSchema>;
export type PriceOption = z.infer<typeof priceOptionSchema>;
type RecordMeta = { id: string; sortOrder: number; version: number; createdAt: string; updatedAt: string };
export type MenuMainCategory = MenuMainCategoryInput & RecordMeta;
export type MenuCategory = MenuCategoryInput & RecordMeta;
export type MenuItem = MenuItemInput & RecordMeta;
export type MenuState = { mainCategories: MenuMainCategory[]; categories: MenuCategory[]; items: MenuItem[] };
export type MenuErrorCode = "invalid" | "unauthorized" | "conflict" | "missing" | "categoryNotEmpty" | "mainCategoryNotEmpty" | "upload" | "storage" | "notEmpty";
export class MenuError extends Error { constructor(public code: MenuErrorCode) { super(code); } }
export type MenuResult = { ok: true; menu: MenuState } | { ok: false; error: MenuErrorCode; fields?: string[] };
export const recordIdentity = z.object({ id: z.uuid(), version: z.number().int().positive() });
const menuEntity = z.enum(["mainCategory", "category", "item"]);
export const menuCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("visibility"), entity: menuEntity, ...recordIdentity.shape, visible: z.boolean() }),
  z.object({ type: z.literal("delete"), entity: menuEntity, ...recordIdentity.shape }),
  z.object({ type: z.literal("move"), entity: menuEntity, ...recordIdentity.shape, direction: z.union([z.literal(-1), z.literal(1)]) }),
  z.object({ type: z.literal("import") }),
]);
export type MenuCommand = z.infer<typeof menuCommandSchema>;
export type MenuMutation =
  | MenuCommand
  | { type: "saveMainCategory"; input: MenuMainCategoryInput; id?: string; version?: number }
  | { type: "saveCategory"; input: MenuCategoryInput; id?: string; version?: number }
  | { type: "saveItem"; input: MenuItemInput; id?: string; version?: number };

export function createDefaultMainCategories(createdAt = "2026-10-19T00:00:00.000Z"): MenuMainCategory[] {
  const counters = { food: 0, drinks: 0 };
  return defaultMainCategories.map(entry => ({
    id: entry.id,
    group: entry.group,
    nameTr: entry.nameTr,
    nameEn: entry.nameEn,
    descriptionTr: "",
    descriptionEn: "",
    imageUrl: entry.imageUrl,
    visible: true,
    sortOrder: counters[entry.group]++,
    version: 1,
    createdAt,
    updatedAt: createdAt,
  }));
}

function collectDistinctDescriptions(categories: { descriptionTr: string; descriptionEn: string }[], field: "descriptionTr" | "descriptionEn") {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const category of categories) {
    const value = category[field].trim();
    const key = value.replace(/\s+/g, " ");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    parts.push(value);
  }
  return parts.join("\n\n");
}

export function normalizeMenuState(menu: {
  mainCategories?: (Omit<MenuMainCategory, "descriptionTr" | "descriptionEn"> & { descriptionTr?: string; descriptionEn?: string })[];
  categories: (Omit<MenuCategory, "mainCategoryId"> & { mainCategoryId?: string | null })[];
  items: MenuItem[];
}): MenuState {
  const categories = menu.categories.map(category => ({
    ...category,
    mainCategoryId: category.mainCategoryId !== undefined
      ? category.mainCategoryId
      : (!Array.isArray(menu.mainCategories) ? defaultMainCategoryForCategoryName(category.group, category.nameTr) : null),
  }));
  const rawMainCategories = Array.isArray(menu.mainCategories)
    ? menu.mainCategories
    : (!menu.categories.length && !menu.items.length ? [] : createDefaultMainCategories());

  const mainCategories: MenuMainCategory[] = rawMainCategories.map(mc => {
    const linked = categories
      .filter(category => category.mainCategoryId === mc.id)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
    return {
      ...mc,
      descriptionTr: mc.descriptionTr !== undefined ? mc.descriptionTr : collectDistinctDescriptions(linked, "descriptionTr"),
      descriptionEn: mc.descriptionEn !== undefined ? mc.descriptionEn : collectDistinctDescriptions(linked, "descriptionEn"),
    };
  });

  return { mainCategories, categories, items: menu.items };
}

export function publicMenuState(menu: MenuState): MenuState {
  const rawMainCategories = menu.mainCategories ?? [];
  const hiddenMainCategoryIds = new Set(rawMainCategories.filter(mc => !mc.visible).map(mc => mc.id));
  const mainCategories = rawMainCategories
    .filter(mc => mc.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const categories = menu.categories.filter(category =>
    category.visible
    && !(category.mainCategoryId && hiddenMainCategoryIds.has(category.mainCategoryId))
    && !(category.group === "drinks" && (
      category.id === wineByTheGlassCategoryId ||
      category.nameTr === "Kadeh Şaraplar" ||
      category.nameEn === "Wines by the Glass"
    ))
  ).sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const categoryIds = new Set(categories.map(category => category.id));
  return {
    mainCategories,
    categories,
    items: menu.items
      .filter(item => item.visible && categoryIds.has(item.categoryId) && itemInputSchema.safeParse(item).success)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)),
  };
}
export function menuText(record: { nameTr: string; nameEn: string; descriptionTr: string; descriptionEn: string }, locale: string) {
  return locale === "en" ? { name: record.nameEn, description: record.descriptionEn } : { name: record.nameTr, description: record.descriptionTr };
}
