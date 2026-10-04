import { isBlockedFile } from "@/lib/config"
import { bearer, GONE, handle, jsonError } from "@/lib/server/http"
import { addFile, findShare, verifyUploadToken } from "@/lib/server/shares"

// Raw-body upload, one file per request, so the browser can report progress
// and the server can stream straight to storage without buffering.
export async function PUT(req: Request, ctx: RouteContext<"/api/shares/[id]/files">) {
  return handle(async () => {
    const { id } = await ctx.params
    const share = await findShare(id)
    if (!share) return jsonError(GONE, 404)
    if (!verifyUploadToken(share, bearer(req))) return jsonError("Invalid upload token", 403)

    const name = new URL(req.url).searchParams.get("name") ?? "file"
    if (isBlockedFile(name)) return jsonError("Executable files are not allowed", 415)
    if (!req.body) return jsonError("Empty upload")

    const declared = Number(req.headers.get("content-length") ?? 0)
    const file = await addFile(share, name, req.headers.get("content-type") ?? "", req.body, declared)
    return Response.json(file, { status: 201 })
  })
}
