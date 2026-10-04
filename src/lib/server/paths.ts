import "server-only"
import path from "node:path"

export const DATA_DIR = path.resolve(
  // Runtime-only location; keep it out of output file tracing.
  process.env.TMPDROP_DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data"),
)
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads")
