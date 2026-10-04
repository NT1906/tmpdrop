import "server-only"
import { ShareError } from "./shares"

export function jsonError(error: string, status = 400, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers })
}

/** Turns thrown ShareErrors into JSON responses; anything else is a 500. */
export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof ShareError) return jsonError(err.message, err.status)
    console.error(err)
    return jsonError("Something went wrong", 500)
  }
}

export function bearer(req: Request) {
  const value = req.headers.get("authorization")
  return value?.startsWith("Bearer ") ? value.slice(7) : null
}

export const GONE = "This share has expired, been deleted, or never existed"
