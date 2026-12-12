import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { workerMediaBucket } from "#worker-bindings";
import { requireAdmin, AdminError } from "../admin/access";
import { localDirectory } from "../admin/local-store";
import { inspectMedia } from "./media";
export async function savePoster(file: File) {
  const { mode } = await requireAdmin();
  const media = await inspectMedia(file);
  if (!media) throw new AdminError("upload");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { extension, contentType } = media;
  const name = `${randomUUID()}.${extension}`;
  if (mode === "local") {
    const folder = path.join(localDirectory(), "posters");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes);
    return { url: `/api/local-posters/${name}`, rollback: async () => { await unlink(path.join(folder, name)); } };
  }
  const bucket = workerMediaBucket();
  if (!bucket) throw new AdminError("storage");
  const key = `events/${name}`;
  await bucket.put(key, bytes, {
    httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
  });
  return { url: `/api/event-media/${name}`, rollback: async () => { await bucket.delete(key); } };
}
