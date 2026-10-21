import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { adminMode } from "@/lib/admin/mode";
import { requireAdmin, AdminError } from "@/lib/admin/access";
import { savePoster } from "@/lib/events/posters";
import { IMAGE_LIMIT, VIDEO_LIMIT, mediaTypes, type MediaExtension } from "@/lib/events/media";

function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) throw new AdminError("unauthorized");
}
export async function POST(request: Request) {
  try {
    const mode = adminMode();
    if (mode === "local") {
      requireSameOrigin(request);
      await requireAdmin();
      if (Number(request.headers.get("content-length")) > VIDEO_LIMIT + 65536) return Response.json({ error: "upload" }, { status: 413 });
      const data = await request.formData();
      const file = data.get("poster");
      if (!(file instanceof File)) throw new AdminError("upload");
      const saved = await savePoster(file);
      return Response.json({ url: saved.url });
    }
    if (mode !== "hosted") return Response.json({ error: "storage" }, { status: 503 });
    // Blob verifies completion callbacks itself; authentication is required before issuing any token.
    const body = await request.json() as HandleUploadBody;
    const result = await handleUpload({
      request, body,
      onBeforeGenerateToken: async pathname => {
        requireSameOrigin(request);
        const admin = await requireAdmin();
        const match = /^events\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.exec(pathname);
        if (!match) throw new AdminError("upload");
        const extension = match[1] as MediaExtension;
        return {
          allowedContentTypes: [mediaTypes[extension]],
          maximumSizeInBytes: extension === "mp4" || extension === "webm" ? VIDEO_LIMIT : IMAGE_LIMIT,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ adminId: admin.id }),
        };
      },
      onUploadCompleted: async () => { /* The authenticated save action attaches the media to an event. */ },
    });
    return Response.json(result);
  } catch (error) {
    const code = error instanceof AdminError ? error.code : "upload";
    return Response.json({ error: code }, { status: code === "unauthorized" ? 403 : 400 });
  }
}
