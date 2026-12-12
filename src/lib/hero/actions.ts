"use server";
import { z } from "zod";
import { revalidatePath, updateTag } from "next/cache";
import { AdminError, requireAdmin } from "../admin/access";
import { HeroMediaError, type HeroMediaResult } from "./model";
import { publishHeroMedia, removeHeroMedia, unpublishHeroMedia } from "./repository";
import { deleteHeroFile } from "./storage";

function refreshHero() {
  updateTag("hero");
  revalidatePath("/[locale]", "layout");
}

function failure(error: unknown): HeroMediaResult {
  if (error instanceof HeroMediaError) return { ok: false, error: error.code };
  if (error instanceof AdminError) return { ok: false, error: error.code === "unauthorized" ? "unauthorized" : "storage" };
  return { ok: false, error: "storage" };
}

const idSchema = z.uuid();

export async function publishHeroMediaAction(id: string): Promise<HeroMediaResult> {
  try {
    await requireAdmin();
    if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid" };
    const items = await publishHeroMedia(id);
    refreshHero();
    return { ok: true, items };
  } catch (error) {
    return failure(error);
  }
}

export async function unpublishHeroMediaAction(): Promise<HeroMediaResult> {
  try {
    await requireAdmin();
    const items = await unpublishHeroMedia();
    refreshHero();
    return { ok: true, items };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteHeroMediaAction(id: string): Promise<HeroMediaResult> {
  try {
    await requireAdmin();
    if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid" };
    const { items, removedUrl } = await removeHeroMedia(id);
    await deleteHeroFile(removedUrl);
    refreshHero();
    return { ok: true, items };
  } catch (error) {
    return failure(error);
  }
}
