import "server-only";
import { desc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { getDb, withReadDatabase } from "@/db";
import { heroMedia } from "@/db/schema";
import { adminMode } from "../admin/mode";
import { requireAdmin } from "../admin/access";
import { changeLocalStore, readLocalStore } from "../admin/local-store";
import { HERO_MEDIA_LIMIT, HeroMediaError, type HeroMediaKind, type HeroMediaRecord } from "./model";

const readHostedPublished = unstable_cache(
  () => withReadDatabase(async (db): Promise<HeroMediaRecord | null> => {
    const [row] = await db.select().from(heroMedia).where(eq(heroMedia.published, true)).orderBy(desc(heroMedia.createdAt)).limit(1);
    return row ?? null;
  }),
  ["public-hero-v1"],
  { tags: ["hero"], revalidate: 60 },
);

export async function publicHeroMedia(): Promise<HeroMediaRecord | null> {
  await connection();
  const mode = adminMode();
  if (mode === "local") {
    const items = (await readLocalStore()).heroMedia ?? [];
    return items.find(item => item.published) ?? null;
  }
  if (mode === "hosted") return readHostedPublished();
  return null;
}

export async function adminHeroMedia(): Promise<HeroMediaRecord[]> {
  const { mode } = await requireAdmin();
  if (mode === "local") {
    return [...((await readLocalStore()).heroMedia ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return getDb().select().from(heroMedia).orderBy(desc(heroMedia.createdAt));
}

export async function addHeroMedia(input: {
  mediaUrl: string;
  mediaKind: HeroMediaKind;
  label: string;
  publish: boolean;
}): Promise<HeroMediaRecord[]> {
  const { mode } = await requireAdmin();
  const now = new Date().toISOString();
  if (mode === "local") {
    return changeLocalStore(store => {
      const existing = store.heroMedia ?? [];
      if (existing.length >= HERO_MEDIA_LIMIT) throw new HeroMediaError("limit");
      const next = input.publish ? existing.map(item => ({ ...item, published: false })) : [...existing];
      const record: HeroMediaRecord = {
        id: randomUUID(),
        mediaUrl: input.mediaUrl,
        mediaKind: input.mediaKind,
        label: input.label,
        published: input.publish,
        createdAt: now,
      };
      store.heroMedia = [record, ...next];
      return store.heroMedia;
    });
  }
  return getDb().transaction(async tx => {
    const current = await tx.select({ id: heroMedia.id }).from(heroMedia);
    if (current.length >= HERO_MEDIA_LIMIT) throw new HeroMediaError("limit");
    if (input.publish) await tx.update(heroMedia).set({ published: false });
    await tx.insert(heroMedia).values({
      mediaUrl: input.mediaUrl,
      mediaKind: input.mediaKind,
      label: input.label,
      published: input.publish,
    });
    return tx.select().from(heroMedia).orderBy(desc(heroMedia.createdAt));
  });
}

export async function publishHeroMedia(id: string): Promise<HeroMediaRecord[]> {
  const { mode } = await requireAdmin();
  if (mode === "local") {
    return changeLocalStore(store => {
      const existing = store.heroMedia ?? [];
      if (!existing.some(item => item.id === id)) throw new HeroMediaError("missing");
      store.heroMedia = existing.map(item => ({ ...item, published: item.id === id }));
      return [...store.heroMedia].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }
  return getDb().transaction(async tx => {
    const [target] = await tx.select({ id: heroMedia.id }).from(heroMedia).where(eq(heroMedia.id, id)).limit(1);
    if (!target) throw new HeroMediaError("missing");
    await tx.update(heroMedia).set({ published: false });
    await tx.update(heroMedia).set({ published: true }).where(eq(heroMedia.id, id));
    return tx.select().from(heroMedia).orderBy(desc(heroMedia.createdAt));
  });
}

export async function unpublishHeroMedia(): Promise<HeroMediaRecord[]> {
  const { mode } = await requireAdmin();
  if (mode === "local") {
    return changeLocalStore(store => {
      store.heroMedia = (store.heroMedia ?? []).map(item => ({ ...item, published: false }));
      return [...store.heroMedia].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }
  const db = getDb();
  await db.update(heroMedia).set({ published: false });
  return db.select().from(heroMedia).orderBy(desc(heroMedia.createdAt));
}

export async function removeHeroMedia(id: string): Promise<{ items: HeroMediaRecord[]; removedUrl: string }> {
  const { mode } = await requireAdmin();
  if (mode === "local") {
    return changeLocalStore(store => {
      const existing = store.heroMedia ?? [];
      const target = existing.find(item => item.id === id);
      if (!target) throw new HeroMediaError("missing");
      store.heroMedia = existing.filter(item => item.id !== id);
      return {
        items: [...store.heroMedia].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        removedUrl: target.mediaUrl,
      };
    });
  }
  const db = getDb();
  const [removed] = await db.delete(heroMedia).where(eq(heroMedia.id, id)).returning();
  if (!removed) throw new HeroMediaError("missing");
  const items = await db.select().from(heroMedia).orderBy(desc(heroMedia.createdAt));
  return { items, removedUrl: removed.mediaUrl };
}
