export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startCleanupScheduler } = await import("./lib/server/cleanup-scheduler")
    startCleanupScheduler()
  }
}
