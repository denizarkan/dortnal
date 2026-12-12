export const HERO_MEDIA_LIMIT = 5;

export type HeroMediaKind = "image" | "video";

export type HeroMediaRecord = {
  id: string;
  mediaUrl: string;
  mediaKind: HeroMediaKind;
  label: string;
  published: boolean;
  createdAt: string;
};

export type HeroMediaErrorCode = "invalid" | "unauthorized" | "limit" | "missing" | "upload" | "storage";

export type HeroMediaResult =
  | { ok: true; items: HeroMediaRecord[] }
  | { ok: false; error: HeroMediaErrorCode };

export class HeroMediaError extends Error {
  constructor(public code: HeroMediaErrorCode) {
    super(code);
  }
}

export function sanitizeHeroLabel(raw: string, fallback = "") {
  const cleaned = raw.trim().slice(0, 160);
  return cleaned || fallback.trim().slice(0, 160);
}
