import { GONE, handle, jsonError } from "@/lib/server/http"
import { clientIp, rateLimit } from "@/lib/server/rate-limit"
import { checkPassword, findShare, isViewable, openShare } from "@/lib/server/shares"

// Opening is a POST so link unfurlers and prefetchers can't burn a view.
export async function POST(req: Request, ctx: RouteContext<"/api/shares/[id]/open">) {
  return handle(async () => {
    const { id } = await ctx.params
    const share = await findShare(id)
    if (!share || !isViewable(share)) return jsonError(GONE, 404)

    if (share.password_hash) {
      const limit = rateLimit(`unlock:${id}:${clientIp(req.headers)}`, 10, 60_000)
      if (!limit.ok) return jsonError("Too many attempts — wait a minute", 429)
      const body = (await req.json().catch(() => ({}))) as { password?: unknown }
      const password = typeof body.password === "string" ? body.password : undefined
      if (!(await checkPassword(share, password))) return jsonError("Wrong password", 401)
    }

    const data = openShare(share)
    if (!data) return jsonError(GONE, 404)
    return Response.json(data)
  })
}
