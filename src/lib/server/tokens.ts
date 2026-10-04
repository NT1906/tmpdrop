import "server-only"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { DATA_DIR } from "./paths"

function loadSecret() {
  if (process.env.TMPDROP_SECRET) return process.env.TMPDROP_SECRET
  // No secret configured: generate one and keep it next to the database so
  // download links survive restarts.
  const file = path.join(DATA_DIR, ".secret")
  try {
    return fs.readFileSync(file, "utf8").trim()
  } catch {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    const secret = crypto.randomBytes(32).toString("hex")
    fs.writeFileSync(file, secret, { mode: 0o600 })
    return secret
  }
}

const SECRET = loadSecret()

export function randomToken(bytes = 24) {
  return crypto.randomBytes(bytes).toString("base64url")
}

export function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex")
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url")
}

/** A token that lets the holder download a share's files until `expiresAt`. */
export function createAccessToken(shareId: string, expiresAt: number) {
  return `${expiresAt}.${sign(`${shareId}.${expiresAt}`)}`
}

export function verifyAccessToken(shareId: string, token: string | null) {
  if (!token) return false
  const [exp, sig] = token.split(".")
  const expiresAt = Number(exp)
  if (!sig || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false
  return safeEqual(sig, sign(`${shareId}.${expiresAt}`))
}
