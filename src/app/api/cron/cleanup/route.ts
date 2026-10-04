import { jsonError } from "@/lib/server/http"
import { cleanupExpired } from "@/lib/server/shares"

// For hosts without a long-running process (e.g. Vercel Cron): call this
// with `Authorization: Bearer $CRON_SECRET`.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return jsonError("Unauthorized", 401)
  const deleted = await cleanupExpired()
  return Response.json({ deleted })
}
