import { cleanupExpired } from "./shares"

const INTERVAL_MS = 10 * 60 * 1000

/** Every 10 minutes: find expired shares, delete their files, then their records. */
export function startCleanupScheduler() {
  const g = globalThis as unknown as { __tmpdropCleanup?: NodeJS.Timeout }
  if (g.__tmpdropCleanup) return

  const run = async () => {
    try {
      const deleted = await cleanupExpired()
      if (deleted > 0) console.log(`[tmpdrop] cleanup removed ${deleted} share(s)`)
    } catch (err) {
      console.error("[tmpdrop] cleanup failed", err)
    }
  }
  void run()
  g.__tmpdropCleanup = setInterval(run, INTERVAL_MS)
  g.__tmpdropCleanup.unref()
}
