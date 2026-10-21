import { z } from "zod";

const name = z.string().trim().min(1).max(180);
const description = z.string().trim().max(5000);
export const menuGroup = z.enum(["food", "drinks"]);
export function isMenuImage(value: string) {
  if (!value) return true;
  if (/^\/api\/local-posters\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(value)) return true;
  if (/^\/assets\/images\/(?!.*\.\.)[a-zA-Z0-9_~./-]+\.(jpg|jpeg|png|webp|avif)$/.test(value)) return true;
  try { const url = new URL(value); return url.protocol === "https:" && /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname) && /\.(jpg|jpeg|png|webp|avif)$/.test(url.pathname) && !url.username && !url.password && !url.port; } catch { return false; }
}
export const categoryInputSchema = z.object({ group: menuGroup, nameTr: name, nameEn: name, descriptionTr: description, descriptionEn: description, noteTr: description, noteEn: description, visible: z.boolean() });
export const priceOptionSchema = z.object({ labelTr: z.string().trim().max(180), labelEn: z.string().trim().max(180), priceKurus: z.number().int().min(0).max(100_000_000) });
export const itemInputSchema = z.object({
  categoryId: z.uuid(), nameTr: name, nameEn: name, descriptionTr: description, descriptionEn: description,
  imageUrl: z.string().max(2048).refine(isMenuImage), visible: z.boolean(),
  variants: z.array(priceOptionSchema).min(1).max(20), extras: z.array(priceOptionSchema).max(20),
}).refine(item => item.variants.every(option => option.labelTr && option.labelEn || item.variants.length === 1 && !option.labelTr && !option.labelEn), { path: ["variants"], message: "labelsRequired" })
  .refine(item => item.extras.every(option => option.labelTr && option.labelEn), { path: ["extras"], message: "labelsRequired" });
export type MenuCategoryInput = z.infer<typeof categoryInputSchema>;
export type MenuItemInput = z.infer<typeof itemInputSchema>;
export type PriceOption = z.infer<typeof priceOptionSchema>;
type RecordMeta = { id: string; sortOrder: number; version: number; createdAt: string; updatedAt: string };
export type MenuCategory = MenuCategoryInput & RecordMeta;
export type MenuItem = MenuItemInput & RecordMeta;
export type MenuState = { categories: MenuCategory[]; items: MenuItem[] };
export type MenuErrorCode = "invalid" | "unauthorized" | "conflict" | "missing" | "categoryNotEmpty" | "storage" | "upload" | "notEmpty";
export class MenuError extends Error { constructor(public code: MenuErrorCode) { super(code); } }
export type MenuResult = { ok: true; menu: MenuState } | { ok: false; error: MenuErrorCode; fields?: string[] };
export const recordIdentity = z.object({ id: z.uuid(), version: z.number().int().positive() });
export const menuCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("visibility"), entity: z.enum(["category", "item"]), ...recordIdentity.shape, visible: z.boolean() }),
  z.object({ type: z.literal("delete"), entity: z.enum(["category", "item"]), ...recordIdentity.shape }),
  z.object({ type: z.literal("move"), entity: z.enum(["category", "item"]), ...recordIdentity.shape, direction: z.union([z.literal(-1), z.literal(1)]) }),
  z.object({ type: z.literal("import") }),
]);
export type MenuCommand = z.infer<typeof menuCommandSchema>;
export type MenuMutation = MenuCommand | { type: "saveCategory"; input: MenuCategoryInput; id?: string; version?: number } | { type: "saveItem"; input: MenuItemInput; id?: string; version?: number };
export function publicMenuState(menu: MenuState): MenuState {
  const categories = menu.categories.filter(category => category.visible).sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const categoryIds = new Set(categories.map(category => category.id));
  return { categories, items: menu.items.filter(item => item.visible && categoryIds.has(item.categoryId) && itemInputSchema.safeParse(item).success).sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)) };
}
export function menuText(record: { nameTr: string; nameEn: string; descriptionTr: string; descriptionEn: string }, locale: string) {
  return locale === "en" ? { name: record.nameEn, description: record.descriptionEn } : { name: record.nameTr, description: record.descriptionTr };
}
