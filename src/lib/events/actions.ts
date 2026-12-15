"use server";
import { z } from "zod";
import { revalidatePath, updateTag } from "next/cache";
import { AdminError, requireAdmin } from "../admin/access";
import { eventInputSchema, type EventResult } from "./model";
import { adminEvents, persistEvent, removeEvent } from "./repository";
import { savePoster } from "./posters";
function refreshEvents() { updateTag("events"); revalidatePath("/[locale]", "layout"); }
function failure(error: unknown): EventResult { return { ok: false, error: error instanceof AdminError ? error.code : "storage" }; }
const identity = z.object({ id: z.uuid(), version: z.number().int().positive() });
export async function saveEventAction(data: FormData): Promise<EventResult> {
  let uploaded: Awaited<ReturnType<typeof savePoster>> | undefined;
  try {
    await requireAdmin();
    const raw = data.get("event");
    if (typeof raw !== "string" || raw.length > 512000) return { ok: false, error: "invalid" };
    const input = JSON.parse(raw);
    const file = data.get("poster");
    const posterImage = data.get("posterImage");
    const candidate = { ...input, posterUrl: file instanceof File && file.size ? "/assets/images/upload.png" : input.posterUrl };
    const checked = eventInputSchema.safeParse(candidate);
    if (!checked.success) return { ok: false, error: "invalid", fields: checked.error.issues.map(issue => String(issue.path[0])) };
    const recordId = input.id ? identity.safeParse(input) : null;
    if (recordId && !recordId.success) return { ok: false, error: "invalid" };
    if (file instanceof File && file.size) uploaded = await savePoster(file, posterImage instanceof File && posterImage.size ? posterImage : undefined);
    const value = eventInputSchema.parse({ ...checked.data, posterUrl: uploaded?.url ?? input.posterUrl });
    if (!value.weekly) value.recurrenceEnabled = true;
    const event = await persistEvent(value, recordId?.success ? recordId.data.id : undefined, recordId?.success ? recordId.data.version : undefined);
    uploaded = undefined;
    refreshEvents();
    return { ok: true, event };
  } catch (error) {
    if (uploaded) await uploaded.rollback().catch(() => undefined);
    if (error instanceof SyntaxError || error instanceof z.ZodError) return { ok: false, error: "invalid" };
    return failure(error);
  }
}
export async function toggleRecurringAction(id: string, version: number, enabled: boolean): Promise<EventResult> {
  try {
    await requireAdmin();
    if (!identity.safeParse({ id, version }).success || typeof enabled !== "boolean") return { ok: false, error: "invalid" };
    const event = (await adminEvents()).find(item => item.id === id);
    if (!event?.weekly) return { ok: false, error: "missing" };
    const saved = await persistEvent(eventInputSchema.parse({ ...event, recurrenceEnabled: enabled }), id, version);
    refreshEvents();
    return { ok: true, event: saved };
  } catch (error) { return failure(error); }
}
export async function deleteEventAction(id: string, version: number): Promise<EventResult> {
  try {
    await requireAdmin();
    if (!identity.safeParse({ id, version }).success) return { ok: false, error: "invalid" };
    await removeEvent(id, version);
    refreshEvents();
    return { ok: true };
  } catch (error) { return failure(error); }
}
