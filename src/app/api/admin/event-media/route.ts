import { adminMode } from "@/lib/admin/mode";
import { requireAdmin, AdminError } from "@/lib/admin/access";
import { savePoster } from "@/lib/events/posters";
import { VIDEO_LIMIT } from "@/lib/events/media";

function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) throw new AdminError("unauthorized");
}
export async function POST(request: Request) {
  try {
    const mode = adminMode();
    if (mode !== "local" && mode !== "hosted") return Response.json({ error: "storage" }, { status: 503 });
    requireSameOrigin(request);
    await requireAdmin();
    if (Number(request.headers.get("content-length")) > VIDEO_LIMIT + 65536) return Response.json({ error: "upload" }, { status: 413 });
    const data = await request.formData();
    const file = data.get("poster");
    if (!(file instanceof File)) throw new AdminError("upload");
    const saved = await savePoster(file);
    return Response.json({ url: saved.url });
  } catch (error) {
    const code = error instanceof AdminError ? error.code : "upload";
    const status = code === "unauthorized" ? 403 : code === "storage" ? 503 : 400;
    return Response.json({ error: code }, { status });
  }
}
