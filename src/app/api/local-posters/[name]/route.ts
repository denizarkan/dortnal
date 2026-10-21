import { stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import path from "node:path";
import { adminMode } from "@/lib/admin/mode";
import { localDirectory } from "@/lib/admin/local-store";
import { mediaRange, mediaTypes, type MediaExtension } from "@/lib/events/media";
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  if (adminMode() !== "local") return new Response(null, { status: 404 });
  const { name } = await params;
  const match = /^[a-f0-9-]{36}\.(png|jpg|webp|mp4|webm)$/.exec(name);
  if (!match) return new Response(null, { status: 404 });
  try {
    const file = path.join(localDirectory(), "posters", name);
    const { size } = await stat(file);
    const rangeHeader = request.headers.get("range");
    const range = rangeHeader ? mediaRange(rangeHeader, size) : null;
    if (rangeHeader && !range) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const headers: Record<string, string> = {
      "Content-Type": mediaTypes[match[1] as MediaExtension], "Accept-Ranges": "bytes",
      "Content-Length": String(range ? range.end - range.start + 1 : size),
      "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff",
    };
    if (range) headers["Content-Range"] = `bytes ${range.start}-${range.end}/${size}`;
    const stream = Readable.toWeb(createReadStream(file, range ?? undefined)) as ReadableStream<Uint8Array>;
    return new Response(stream, { status: range ? 206 : 200, headers });
  } catch { return new Response(null, { status: 404 }); }
}
