import { workerMediaBucket } from "#worker-bindings";
import { mediaRange, mediaTypes, type MediaExtension } from "@/lib/events/media";

const MEDIA_NAME = /^[a-f0-9-]{36}\.(png|jpg|webp|mp4|webm)$/;

function baseHeaders(extension: MediaExtension, size: number, etag?: string) {
  const headers: Record<string, string> = {
    "Content-Type": mediaTypes[extension],
    "Accept-Ranges": "bytes",
    "Content-Length": String(size),
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  if (etag) headers.ETag = etag;
  return headers;
}

export async function HEAD(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = MEDIA_NAME.exec(name);
  if (!match) return new Response(null, { status: 404 });
  const bucket = workerMediaBucket();
  if (!bucket) return new Response(null, { status: 404 });
  const object = await bucket.head(`events/${name}`);
  if (!object) return new Response(null, { status: 404 });
  return new Response(null, { status: 200, headers: baseHeaders(match[1] as MediaExtension, object.size, object.httpEtag) });
}

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = MEDIA_NAME.exec(name);
  if (!match) return new Response(null, { status: 404 });
  const bucket = workerMediaBucket();
  if (!bucket) return new Response(null, { status: 404 });
  const key = `events/${name}`;
  const extension = match[1] as MediaExtension;
  const rangeHeader = request.headers.get("range");

  if (rangeHeader) {
    const head = await bucket.head(key);
    if (!head) return new Response(null, { status: 404 });
    const range = mediaRange(rangeHeader, head.size);
    if (!range) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${head.size}` } });
    const length = range.end - range.start + 1;
    const object = await bucket.get(key, { range: { offset: range.start, length } });
    if (!object) return new Response(null, { status: 404 });
    const headers = baseHeaders(extension, length, object.httpEtag);
    headers["Content-Range"] = `bytes ${range.start}-${range.end}/${head.size}`;
    return new Response(object.body, { status: 206, headers });
  }

  const object = await bucket.get(key);
  if (!object) return new Response(null, { status: 404 });
  if (object.httpEtag && request.headers.get("if-none-match") === object.httpEtag) {
    await object.body.cancel().catch(() => undefined);
    return new Response(null, { status: 304, headers: { ETag: object.httpEtag, "Cache-Control": "public, max-age=31536000, immutable" } });
  }
  return new Response(object.body, { status: 200, headers: baseHeaders(extension, object.size, object.httpEtag) });
}
