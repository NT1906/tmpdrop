import { bearer, GONE, handle, jsonError } from "@/lib/server/http"
import { finalizeShare, findShare, verifyUploadToken } from "@/lib/server/shares"

export async function POST(req: Request, ctx: RouteContext<"/api/shares/[id]/finalize">) {
  return handle(async () => {
    const { id } = await ctx.params
    const share = await findShare(id)
    if (!share) return jsonError(GONE, 404)
    if (!verifyUploadToken(share, bearer(req))) return jsonError("Invalid upload token", 403)
    finalizeShare(share)
    return Response.json({ ok: true })
  })
}
