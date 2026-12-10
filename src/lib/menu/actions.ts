"use server";
import { z } from "zod";
import { revalidatePath, updateTag } from "next/cache";
import { AdminError, requireAdmin } from "../admin/access";
import { categoryInputSchema, itemInputSchema, menuCommandSchema, MenuError, recordIdentity, type MenuResult } from "./model";
import { mutateMenu } from "./repository";

function errorResult(error: unknown): MenuResult {
  if (error instanceof MenuError) return { ok: false, error: error.code };
  if (error instanceof AdminError && error.code === "unauthorized") return { ok: false, error: "unauthorized" };
  return { ok: false, error: error instanceof SyntaxError || error instanceof z.ZodError ? "invalid" : "storage" };
}
function refreshMenu() { updateTag("menu"); revalidatePath("/[locale]/menu", "page"); revalidatePath("/[locale]/admin/menu", "page"); }
function identity(raw: Record<string, unknown>) { return raw.id ? recordIdentity.parse(raw) : {}; }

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
