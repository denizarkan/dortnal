import { adminMode } from "@/lib/admin/mode";
import { requireAdmin, requireSameOrigin, AdminError } from "@/lib/admin/access";
import { savePoster } from "@/lib/events/posters";
import { IMAGE_LIMIT, VIDEO_LIMIT } from "@/lib/events/media";

export async function POST(request: Request) {
  try {
    const mode = adminMode();
    if (mode !== "local" && mode !== "hosted") return Response.json({ error: "storage" }, { status: 503 });
    requireSameOrigin(request);
    await requireAdmin();
    if (Number(request.headers.get("content-length")) > VIDEO_LIMIT + IMAGE_LIMIT + 65536) return Response.json({ error: "upload" }, { status: 413 });
    const data = await request.formData();
    const file = data.get("poster");
    const posterImage = data.get("posterImage");
    if (!(file instanceof File)) throw new AdminError("upload");
    const saved = await savePoster(file, posterImage instanceof File && posterImage.size > 0 ? posterImage : undefined);
    return Response.json({ url: saved.url, ...(saved.posterImageUrl ? { posterImageUrl: saved.posterImageUrl } : {}) });
  } catch (error) {
    const code = error instanceof AdminError ? error.code : "upload";
    const status = code === "unauthorized" ? 403 : code === "storage" ? 503 : 400;
    return Response.json({ error: code }, { status });
  }
}
