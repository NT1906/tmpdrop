import { GONE, handle } from "@/lib/server/http"
import { findShare, isGated, isViewable, openShare } from "@/lib/server/shares"

// `curl yourapp.com/api/shares/<id>/raw` — plain shares only.
export async function GET(_req: Request, ctx: RouteContext<"/api/shares/[id]/raw">) {
  return handle(async () => {
    const { id } = await ctx.params
    const share = await findShare(id)
    if (!share || !isViewable(share) || !share.content) return new Response(GONE + "\n", { status: 404 })
    if (isGated(share)) return new Response("This share is protected — open it in a browser\n", { status: 403 })
    const data = openShare(share)
    if (!data) return new Response(GONE + "\n", { status: 404 })
    return new Response(data.content, {
      headers: { "content-type": "text/plain; charset=utf-8", "x-content-type-options": "nosniff" },
    })
  })
}
