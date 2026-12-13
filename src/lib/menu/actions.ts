"use server";
import { z } from "zod";
import { revalidatePath, updateTag } from "next/cache";
import { AdminError, requireAdmin } from "../admin/access";
import { inspectMedia } from "../events/media";
import { savePoster } from "../events/posters";
import { categoryInputSchema, itemInputSchema, mainCategoryInputSchema, menuCommandSchema, MenuError, recordIdentity, type MenuResult } from "./model";
import { mutateMenu } from "./repository";

function errorResult(error: unknown): MenuResult {
  if (error instanceof MenuError) return { ok: false, error: error.code };
  if (error instanceof AdminError) {
    if (error.code === "unauthorized") return { ok: false, error: "unauthorized" };
    if (error.code === "upload") return { ok: false, error: "upload" };
  }
  return { ok: false, error: error instanceof SyntaxError || error instanceof z.ZodError ? "invalid" : "storage" };
}
function refreshMenu() { updateTag("menu"); revalidatePath("/[locale]/menu", "page"); revalidatePath("/[locale]/admin/menu", "page"); }
function identity(raw: Record<string, unknown>) { return raw.id ? recordIdentity.parse(raw) : {}; }

export async function saveMenuMainCategoryAction(data: FormData): Promise<MenuResult> {
  let uploaded: { url: string; rollback: () => Promise<void> } | null = null;
  try {
    await requireAdmin();
    const raw = data.get("mainCategory");
    if (typeof raw !== "string" || raw.length > 50000) return { ok: false, error: "invalid" };
    const value = JSON.parse(raw) as Record<string, unknown>;
    const file = data.get("image");
    if (file instanceof File && file.size > 0) {
      const media = await inspectMedia(file);
      if (!media || media.video) return { ok: false, error: "upload" };
      uploaded = await savePoster(file);
      value.imageUrl = uploaded.url;
    }
    const parsed = mainCategoryInputSchema.safeParse(value);
    if (!parsed.success) {
      if (uploaded) await uploaded.rollback().catch(() => undefined);
      return { ok: false, error: "invalid", fields: parsed.error.issues.map(issue => String(issue.path[0])) };
    }
    const menu = await mutateMenu({ type: "saveMainCategory", input: parsed.data, ...identity(value) });
    refreshMenu();
    return { ok: true, menu };
  } catch (error) {
    if (uploaded) await uploaded.rollback().catch(() => undefined);
    return errorResult(error);
  }
}

export async function saveMenuCategoryAction(raw: unknown): Promise<MenuResult> {
  try {
    await requireAdmin();
    const input = categoryInputSchema.parse(raw);
    const menu = await mutateMenu({ type: "saveCategory", input, ...identity(raw as Record<string, unknown>) });
    refreshMenu(); return { ok: true, menu };
  } catch (error) { return errorResult(error); }
}
export async function saveMenuItemAction(data: FormData): Promise<MenuResult> {
  try {
    await requireAdmin();
    const raw = data.get("item");
    if (typeof raw !== "string" || raw.length > 100000) return { ok: false, error: "invalid" };
    const value = JSON.parse(raw);
    const parsed = itemInputSchema.safeParse(value);
    if (!parsed.success) return { ok: false, error: "invalid", fields: parsed.error.issues.map(issue => String(issue.path[0])) };
    const menu = await mutateMenu({ type: "saveItem", input: parsed.data, ...identity(value) });
    refreshMenu(); return { ok: true, menu };
  } catch (error) { return errorResult(error); }
}
export async function menuCommandAction(raw: unknown): Promise<MenuResult> {
  try {
    await requireAdmin();
    const menu = await mutateMenu(menuCommandSchema.parse(raw));
    refreshMenu(); return { ok: true, menu };
  } catch (error) { return errorResult(error); }
}
