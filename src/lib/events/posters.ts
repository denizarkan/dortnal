import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { workerMediaBucket } from "#worker-bindings";
import { requireAdmin, AdminError } from "../admin/access";
import { localDirectory } from "../admin/local-store";
import { inspectMedia } from "./media";

export async function savePoster(file: File, posterImage?: File) {
  const { mode } = await requireAdmin();
  const media = await inspectMedia(file);
  if (!media) throw new AdminError("upload");

  let posterBytes: Uint8Array | null = null;
  if (media.video && posterImage && posterImage.size > 0) {
    const still = await inspectMedia(posterImage);
    if (!still || still.video || still.extension !== "jpg") throw new AdminError("upload");
    posterBytes = new Uint8Array(await posterImage.arrayBuffer());
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const { extension, contentType } = media;
  const id = randomUUID();
  const name = `${id}.${extension}`;
  const posterName = posterBytes ? `${id}.jpg` : null;

  if (mode === "local") {
    const folder = path.join(localDirectory(), "posters");
    await mkdir(folder, { recursive: true });
    const filePath = path.join(folder, name);
    const posterPath = posterName ? path.join(folder, posterName) : null;
    await writeFile(filePath, bytes);
    if (posterBytes && posterPath) {
      try {
        await writeFile(posterPath, posterBytes);
      } catch (error) {
        await unlink(filePath).catch(() => undefined);
        throw error;
      }
    }
    return {
      url: `/api/local-posters/${name}`,
      posterImageUrl: posterName ? `/api/local-posters/${posterName}` : undefined,
      rollback: async () => {
        await unlink(filePath).catch(() => undefined);
        if (posterPath) await unlink(posterPath).catch(() => undefined);
      },
    };
  }

  const bucket = workerMediaBucket();
  if (!bucket) throw new AdminError("storage");
  const key = `events/${name}`;
  const posterKey = posterName ? `events/${posterName}` : null;
  await bucket.put(key, bytes, {
    httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
  });
  if (posterBytes && posterKey) {
    try {
      await bucket.put(posterKey, posterBytes, {
        httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" },
      });
    } catch (error) {
      await bucket.delete(key).catch(() => undefined);
      throw error;
    }
  }
  return {
    url: `/api/event-media/${name}`,
    posterImageUrl: posterName ? `/api/event-media/${posterName}` : undefined,
    rollback: async () => {
      await bucket.delete(key).catch(() => undefined);
      if (posterKey) await bucket.delete(posterKey).catch(() => undefined);
    },
  };
}
