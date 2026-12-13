import "server-only";
import { eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { randomUUID } from "node:crypto";
import { getDb, withReadDatabase } from "@/db";
import { menuCategories, menuItems, menuMainCategories } from "@/db/schema";
import { requireAdmin } from "../admin/access";
import { adminMode } from "../admin/mode";
import { changeLocalStore, readLocalStore } from "../admin/local-store";
import { createSourceMenu } from "./source";
import { applyMenuMutation } from "./mutations";
import { normalizeMenuState, publicMenuState, type MenuMutation, type MenuState } from "./model";

const readHosted = unstable_cache(() => withReadDatabase(async (db): Promise<MenuState> => ({
  mainCategories: await db.select().from(menuMainCategories),
  categories: await db.select().from(menuCategories),
  items: await db.select().from(menuItems),
})), ["menu-v4"], { tags: ["menu"], revalidate: 60 });
export async function publicMenu() {
  await connection();
  const mode = adminMode();
  const menu = mode === "hosted"
    ? await readHosted()
    : mode === "local"
      ? ((await readLocalStore()).menu ?? createSourceMenu())
      : createSourceMenu();
  return publicMenuState(normalizeMenuState(menu));
}
export async function adminMenu(): Promise<MenuState> {
  const { mode } = await requireAdmin();
  if (mode === "local") return normalizeMenuState((await readLocalStore()).menu ?? createSourceMenu());
  const db = getDb();
  return {
    mainCategories: await db.select().from(menuMainCategories),
    categories: await db.select().from(menuCategories),
    items: await db.select().from(menuItems),
  };
}
export async function mutateMenu(mutation: MenuMutation): Promise<MenuState> {
  const { mode } = await requireAdmin();
  const now = new Date().toISOString();
  const id = randomUUID();
  if (mode === "local") return changeLocalStore(store => {
    store.menu = applyMenuMutation(store.menu ? normalizeMenuState(store.menu) : createSourceMenu(), mutation, now, id);
    return store.menu;
  });
  return getDb().transaction(async tx => {
    // All menu mutations share a transaction lock across serverless instances.
    await tx.execute(sql`select pg_advisory_xact_lock(730187)`);
    const before: MenuState = {
      mainCategories: await tx.select().from(menuMainCategories),
      categories: await tx.select().from(menuCategories),
      items: await tx.select().from(menuItems),
    };
    const after = applyMenuMutation(before, mutation, now, id);
    for (const item of before.items) if (!after.items.some(record => record.id === item.id)) await tx.delete(menuItems).where(eq(menuItems.id, item.id));
    for (const category of before.categories) if (!after.categories.some(record => record.id === category.id)) await tx.delete(menuCategories).where(eq(menuCategories.id, category.id));
    for (const mainCategory of before.mainCategories) if (!after.mainCategories.some(record => record.id === mainCategory.id)) await tx.delete(menuMainCategories).where(eq(menuMainCategories.id, mainCategory.id));
    for (const mainCategory of after.mainCategories) {
      const previous = before.mainCategories.find(record => record.id === mainCategory.id);
      if (!previous) await tx.insert(menuMainCategories).values(mainCategory);
      else if (JSON.stringify(previous) !== JSON.stringify(mainCategory)) await tx.update(menuMainCategories).set(mainCategory).where(eq(menuMainCategories.id, mainCategory.id));
    }
    for (const category of after.categories) {
      const previous = before.categories.find(record => record.id === category.id);
      if (!previous) await tx.insert(menuCategories).values(category);
      else if (JSON.stringify(previous) !== JSON.stringify(category)) await tx.update(menuCategories).set(category).where(eq(menuCategories.id, category.id));
    }
    for (const item of after.items) {
      const previous = before.items.find(record => record.id === item.id);
      if (!previous) await tx.insert(menuItems).values(item);
      else if (JSON.stringify(previous) !== JSON.stringify(item)) await tx.update(menuItems).set(item).where(eq(menuItems.id, item.id));
    }
    return after;
  });
}
