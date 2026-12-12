import "server-only";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { workerMediaBucket } from "#worker-bindings";
import { adminMode } from "../admin/mode";
import { localDirectory } from "../admin/local-store";
import { savePoster } from "../events/posters";
import { isVideoPoster } from "../events/media";
import type { HeroMediaKind } from "./model";

export async function saveHeroFile(file: File): Promise<{ url: string; kind: HeroMediaKind; rollback: () => Promise<void> }> {
  const saved = await savePoster(file);
  return {
    url: saved.url,
    kind: isVideoPoster(saved.url) ? "video" : "image",
    rollback: saved.rollback,
  };
}

export async function deleteHeroFile(mediaUrl: string) {
  const mode = adminMode();
  if (mode === "local") {
    const match = /^\/api\/local-posters\/([a-f0-9-]{36}\.(?:png|jpg|webp|mp4|webm))$/.exec(mediaUrl);
    if (!match) return;
    await unlink(path.join(localDirectory(), "posters", match[1])).catch(() => undefined);
    return;
  }
  const match = /^\/api\/event-media\/([a-f0-9-]{36}\.(?:png|jpg|webp|mp4|webm))$/.exec(mediaUrl);
  if (!match) return;
  const bucket = workerMediaBucket();
  if (!bucket) return;
  await bucket.delete(`events/${match[1]}`).catch(() => undefined);
}
