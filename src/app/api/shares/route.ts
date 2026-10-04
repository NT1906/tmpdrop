import { z } from "zod"
import { EXPIRY_OPTIONS, LIMITS } from "@/lib/config"
import { LANGUAGE_IDS } from "@/lib/languages"
import { handle, jsonError } from "@/lib/server/http"
import { clientIp, rateLimit } from "@/lib/server/rate-limit"
import { createShare } from "@/lib/server/shares"

const schema = z.object({
  title: z.string().max(LIMITS.maxTitleLength).optional(),
  mode: z.enum(["text", "code"]),
  language: z.enum(LANGUAGE_IDS),
  content: z.string().optional(),
  expiresIn: z.enum(EXPIRY_OPTIONS.map((o) => o.value) as [string, ...string[]]),
  maxViews: z.union([z.literal(0), z.literal(1), z.literal(5), z.literal(10)]).optional(),
  password: z.string().max(LIMITS.maxPasswordLength).optional(),
  fileCount: z.number().int().min(0),
  totalBytes: z.number().int().min(0),
})

export async function POST(req: Request) {
  return handle(async () => {
    const ip = clientIp(req.headers)
    const limit = rateLimit(`create:${ip}`, LIMITS.sharesPerMinutePerIp, 60_000)
    if (!limit.ok) {
      return jsonError("Too many shares — try again in a minute", 429, { "Retry-After": String(limit.retryAfter) })
    }

    const parsed = schema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return jsonError("Invalid request")

    const share = await createShare(parsed.data as Parameters<typeof createShare>[0], ip)
    return Response.json(share, { status: 201 })
  })
}
