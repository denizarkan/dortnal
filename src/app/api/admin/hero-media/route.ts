import { revalidatePath, revalidateTag } from "next/cache";
import { adminMode } from "@/lib/admin/mode";
import { AdminError, requireAdmin } from "@/lib/admin/access";
import { VIDEO_LIMIT } from "@/lib/events/media";
import { HERO_MEDIA_LIMIT, HeroMediaError, sanitizeHeroLabel } from "@/lib/hero/model";
import { addHeroMedia, adminHeroMedia } from "@/lib/hero/repository";
import { saveHeroFile } from "@/lib/hero/storage";

function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) throw new AdminError("unauthorized");
}

export async function POST(request: Request) {
  let uploaded: Awaited<ReturnType<typeof saveHeroFile>> | undefined;
  try {
    const mode = adminMode();
    if (mode !== "local" && mode !== "hosted") return Response.json({ ok: false, error: "storage" }, { status: 503 });
    requireSameOrigin(request);
    await requireAdmin();
    if (Number(request.headers.get("content-length")) > VIDEO_LIMIT + 65536) {
      return Response.json({ ok: false, error: "upload" }, { status: 413 });
    }
    const existing = await adminHeroMedia();
    if (existing.length >= HERO_MEDIA_LIMIT) {
      return Response.json({ ok: false, error: "limit" }, { status: 409 });
    }
    const data = await request.formData();
    const file = data.get("media");
    if (!(file instanceof File) || !file.size) throw new AdminError("upload");
    const label = sanitizeHeroLabel(String(data.get("label") ?? ""), file.name.replace(/\.[^.]+$/, ""));
    const publish = String(data.get("publish") ?? "true") === "true";
    uploaded = await saveHeroFile(file);
    const items = await addHeroMedia({
      mediaUrl: uploaded.url,
      mediaKind: uploaded.kind,
      label,
      publish,
    });
    uploaded = undefined;
    revalidateTag("hero", "max");
    revalidatePath("/[locale]", "layout");
    return Response.json({ ok: true, items });
  } catch (error) {
    if (uploaded) await uploaded.rollback().catch(() => undefined);
    const code = error instanceof HeroMediaError ? error.code : error instanceof AdminError ? error.code : "storage";
    const status = code === "unauthorized" ? 403 : code === "limit" ? 409 : code === "storage" ? 503 : 400;
    return Response.json({ ok: false, error: code }, { status });
  }
}
