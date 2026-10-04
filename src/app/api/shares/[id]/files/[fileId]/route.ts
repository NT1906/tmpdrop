import { GONE, handle, jsonError } from "@/lib/server/http"
import { findFile, findShare, recordDownload } from "@/lib/server/shares"
import { getObjectStream } from "@/lib/server/storage"
import { verifyAccessToken } from "@/lib/server/tokens"

function contentDisposition(type: "inline" | "attachment", name: string) {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_")
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`
}

export async function GET(req: Request, ctx: RouteContext<"/api/shares/[id]/files/[fileId]">) {
  return handle(async () => {
    const { id, fileId } = await ctx.params
    const url = new URL(req.url)
    if (!verifyAccessToken(id, url.searchParams.get("t"))) return jsonError("This download link has expired", 403)

    const share = await findShare(id)
    const file = share && findFile(id, fileId)
    if (!file) return jsonError(GONE, 404)

    const inline = url.searchParams.get("inline") === "1"
    if (!inline) recordDownload(file.id)

    return new Response(getObjectStream(id, file.id), {
      headers: {
        "content-type": inline ? file.mime : "application/octet-stream",
        "content-length": String(file.size),
        "content-disposition": contentDisposition(inline ? "inline" : "attachment", file.name),
        "x-content-type-options": "nosniff",
        // Chrome's PDF viewer refuses to render inside a sandboxed document.
        "content-security-policy":
          inline && file.mime === "application/pdf"
            ? "default-src 'none'; object-src 'self'; plugin-types application/pdf"
            : "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
        "cache-control": "private, no-store",
      },
    })
  })
}
