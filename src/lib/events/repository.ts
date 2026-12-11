import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { getDb, withReadDatabase } from "@/db";
import { events } from "@/db/schema";
import { adminMode } from "../admin/mode";
import { AdminError, requireAdmin } from "../admin/access";
import { changeLocalStore, readLocalStore } from "../admin/local-store";
import { normalizeEventRecord, type EventInput, type EventRecord } from "./model";
const readHostedPublic = unstable_cache(() => withReadDatabase(async db =>
  (await db.select().from(events).orderBy(desc(events.date))).map(normalizeEventRecord)), ["public-events-v6"], { tags: ["events"], revalidate: 60 });
export async function publicEvents(): Promise<EventRecord[]> {
  await connection();
  const mode = adminMode();
  if (mode === "local") return (await readLocalStore()).events;
  if (mode === "hosted") return readHostedPublic();
  return [];
}
export async function adminEvents() {
  const { mode } = await requireAdmin();
  return mode === "local" ? (await readLocalStore()).events : (await getDb().select().from(events).orderBy(desc(events.updatedAt))).map(normalizeEventRecord);
}
export async function persistEvent(input: EventInput, id?: string, version?: number): Promise<EventRecord> {
  const { mode } = await requireAdmin();
  const now = new Date().toISOString();
  if (mode === "local") return changeLocalStore(store => {
    const previous = id ? store.events.find(event => event.id === id) : undefined;
    if (id && !previous) throw new AdminError("missing");
    if (previous && previous.version !== version) throw new AdminError("conflict");
    const record: EventRecord = { ...input, id: id ?? randomUUID(), version: (previous?.version ?? 0) + 1, createdAt: previous?.createdAt ?? now, updatedAt: now };
    store.events = [...store.events.filter(event => event.id !== record.id), record];
    return record;
  });
  if (id) {
    const [record] = await getDb().update(events).set({ ...input, version: (version ?? 0) + 1, updatedAt: now }).where(and(eq(events.id, id), eq(events.version, version ?? 0))).returning();
    if (!record) throw new AdminError("conflict");
    return record;
  }
  const [record] = await getDb().insert(events).values(input).returning();
  return record;
}
export async function removeEvent(id: string, version: number) {
  const { mode } = await requireAdmin();
  if (mode === "local") return changeLocalStore(store => {
    const event = store.events.find(event => event.id === id);
    if (!event || event.version !== version) throw new AdminError("conflict");
    store.events = store.events.filter(event => event.id !== id);
  });
  const removed = await getDb().delete(events).where(and(eq(events.id, id), eq(events.version, version))).returning({ id: events.id });
  if (!removed.length) throw new AdminError("conflict");
}
