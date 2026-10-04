import { GONE, handle, jsonError } from "@/lib/server/http"
import { deleteShare, findShare, verifyOwnerToken } from "@/lib/server/shares"

export async function DELETE(req: Request, ctx: RouteContext<"/api/shares/[id]">) {
  return handle(async () => {
    const { id } = await ctx.params
    const share = await findShare(id)
    if (!share) return jsonError(GONE, 404)
    if (!verifyOwnerToken(share, req.headers.get("x-owner-token"))) return jsonError("Not your share", 403)
    await deleteShare(id)
    return new Response(null, { status: 204 })
  })
}
