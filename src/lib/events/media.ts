export const IMAGE_LIMIT = 3 * 1024 * 1024;
export const VIDEO_LIMIT = 50 * 1024 * 1024;
export const MEDIA_ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/webm";
export const mediaTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" } as const;
export type MediaExtension = keyof typeof mediaTypes;
export function isVideoPoster(url: string) {
  try { return /\.(mp4|webm)$/i.test(new URL(url, "https://local.invalid").pathname); } catch { return false; }
}
export function isVideoFile(file: Pick<File, "name" | "type">) {
  return file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name);
}
export function videoPosterImageUrl(url: string): string | null {
  try {
    const pathname = new URL(url, "https://local.invalid").pathname;
    const match = /^(\/api\/(?:local-posters|event-media)\/[a-f0-9-]{36})\.(?:mp4|webm)$/i.exec(pathname);
    return match ? `${match[1]}.jpg` : null;
  } catch {
    return null;
  }
}
export function detectMedia(bytes: Uint8Array): MediaExtension | null {
  const text = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes.length < 12) return null;
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return "png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3 && text(4, bytes.length).includes("webm")) return "webm";
  if (text(4, 8) === "ftyp") {
    const boxSize = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    if (boxSize < 16 || boxSize > bytes.length || boxSize % 4 !== 0) return null;
    const brands = [text(8, 12)];
    for (let offset = 16; offset < boxSize; offset += 4) brands.push(text(offset, offset + 4));
    if (brands.some(brand => ["avif", "avis", "heic", "heix", "mif1"].includes(brand))) return null;
    if (brands.some(brand => ["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "dash", "M4V "].includes(brand))) return "mp4";
  }
  return null;
}
export async function inspectMedia(file: File) {
  if (file.size < 12 || file.size > VIDEO_LIMIT) return null;
  const extension = detectMedia(new Uint8Array(await file.slice(0, 4096).arrayBuffer()));
  if (!extension) return null;
  const video = extension === "mp4" || extension === "webm";
  if (file.size > (video ? VIDEO_LIMIT : IMAGE_LIMIT)) return null;
  return { extension, contentType: mediaTypes[extension], video };
}

// A single HTTP byte range, including suffix and open-ended requests used by video players.
export function mediaRange(header: string, size: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || size <= 0 || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && start >= 0 && start <= end && start < size ? { start, end } : null;
}
