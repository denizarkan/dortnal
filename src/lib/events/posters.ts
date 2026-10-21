import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { put, del } from "@vercel/blob";
import { requireAdmin, AdminError } from "../admin/access";
import { localDirectory } from "../admin/local-store";
import { inspectMedia } from "./media";
export async function savePoster(file: File) {
  const { mode } = await requireAdmin();
  const media = await inspectMedia(file);
  if (!media) throw new AdminError("upload");
  const bytes = Buffer.from(await file.arrayBuffer());
  const { extension, contentType } = media;
  const name = `${randomUUID()}.${extension}`;
  if (mode === "local") {
    const folder = path.join(localDirectory(), "posters");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes);
    return { url: `/api/local-posters/${name}`, rollback: async () => { await unlink(path.join(folder, name)); } };
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new AdminError("storage");
  const blob = await put(`events/${name}`, bytes, { access: "public", contentType, addRandomSuffix: false });
  return { url: blob.url, rollback: async () => { await del(blob.url); } };
}
