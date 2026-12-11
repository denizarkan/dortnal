import "server-only";
import { eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { randomUUID } from "node:crypto";
import { getDb, withReadDatabase } from "@/db";
import { menuCategories, menuItems } from "@/db/schema";
import { requireAdmin } from "../admin/access";
import { adminMode } from "../admin/mode";
import { changeLocalStore, readLocalStore } from "../admin/local-store";
import { createSourceMenu } from "./source";
import { applyMenuMutation } from "./mutations";
import { publicMenuState, type MenuMutation, type MenuState } from "./model";

const readHosted = unstable_cache(() => withReadDatabase(async (db): Promise<MenuState> => ({
  categories: await db.select().from(menuCategories), items: await db.select().from(menuItems),
})), ["menu-v2"], { tags: ["menu"], revalidate: 60 });
export async function publicMenu() {
  await connection();
  const mode = adminMode();
  const menu = mode === "hosted" ? await readHosted() : mode === "local" ? (await readLocalStore()).menu ?? createSourceMenu() : createSourceMenu();
  return publicMenuState(menu);
}
export async function adminMenu(): Promise<MenuState> {
  const { mode } = await requireAdmin();
  return mode === "local" ? (await readLocalStore()).menu ?? createSourceMenu() : { categories: await getDb().select().from(menuCategories), items: await getDb().select().from(menuItems) };
}
export async function mutateMenu(mutation: MenuMutation): Promise<MenuState> {
  const { mode } = await requireAdmin();
  const now = new Date().toISOString();
  const id = randomUUID();
  if (mode === "local") return changeLocalStore(store => {
    store.menu = applyMenuMutation(store.menu ?? createSourceMenu(), mutation, now, id);
    return store.menu;
  });
  return getDb().transaction(async tx => {
    // All menu mutations share a transaction lock across serverless instances.
    await tx.execute(sql`select pg_advisory_xact_lock(730187)`);
    const before: MenuState = { categories: await tx.select().from(menuCategories), items: await tx.select().from(menuItems) };
    const after = applyMenuMutation(before, mutation, now, id);
    for (const item of before.items) if (!after.items.some(record => record.id === item.id)) await tx.delete(menuItems).where(eq(menuItems.id, item.id));
    for (const category of before.categories) if (!after.categories.some(record => record.id === category.id)) await tx.delete(menuCategories).where(eq(menuCategories.id, category.id));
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
