import "server-only"
import bcrypt from "bcryptjs"
import { customAlphabet } from "nanoid"
import { BURN_GRACE_SECONDS, EXPIRY_OPTIONS, LIMITS, type ExpiryValue } from "@/lib/config"
import type { CreateShareResponse, ShareDTO, ShareFileDTO, ShareGateDTO, ShareMode } from "@/lib/types"
import { db } from "./db"
import { deleteObject, deleteShareObjects, putObject, UploadRejected } from "./storage"
import { createAccessToken, randomToken, safeEqual, sha256 } from "./tokens"

// Unambiguous alphabet: no 0/O or 1/l/I, so links survive being read aloud.
const shareId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ", 8)
const fileId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 16)

/** Pending shares whose uploads never finished are swept after this long. */
const PENDING_TTL_MS = 60 * 60 * 1000

/** Download links handed to a viewer are valid for at most this long. */
const ACCESS_TOKEN_TTL_MS = 60 * 60 * 1000

const PREVIEWABLE = new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/avif", "application/pdf"])

export interface ShareRow {
  id: string
  status: "pending" | "ready"
  title: string | null
  mode: ShareMode
  language: string
  content: string | null
  password_hash: string | null
  max_views: number | null
  views: number
  total_bytes: number
  owner_token_hash: string
  upload_token_hash: string
  creator_ip: string | null
  created_at: number
  expires_at: number
}

interface FileRow {
  id: string
  share_id: string
  name: string
  size: number
  mime: string
  downloads: number
  created_at: number
}

export class ShareError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}

export interface CreateShareInput {
  title?: string
  mode: ShareMode
  language: string
  content?: string
  expiresIn: ExpiryValue
  maxViews?: number
  password?: string
  fileCount: number
  totalBytes: number
}

export async function createShare(input: CreateShareInput, ip: string): Promise<CreateShareResponse> {
  const content = input.content?.length ? input.content : null
  if (!content && input.fileCount === 0) throw new ShareError("Add some text, code or files first")
  if (content && Buffer.byteLength(content) > LIMITS.maxTextBytes) throw new ShareError("Text exceeds the 5 MB limit")
  if (input.fileCount > LIMITS.maxFilesPerShare) throw new ShareError(`At most ${LIMITS.maxFilesPerShare} files per share`)
  if (input.totalBytes > LIMITS.maxShareBytes) throw new ShareError("Files exceed the 500 MB share limit")

  const expiry = EXPIRY_OPTIONS.find((o) => o.value === input.expiresIn)
  if (!expiry) throw new ShareError("Unknown expiry option")

  const now = Date.now()
  const id = shareId()
  const ownerToken = randomToken()
  const uploadToken = randomToken()
  const expiresAt = now + Math.min(expiry.seconds, LIMITS.maxExpirySeconds) * 1000
  const passwordHash = input.password ? await bcrypt.hash(input.password, 10) : null

  db.prepare(
    `INSERT INTO shares (id, status, title, mode, language, content, password_hash, max_views,
       owner_token_hash, upload_token_hash, creator_ip, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    input.fileCount > 0 ? "pending" : "ready",
    input.title?.trim() || null,
    input.mode,
    input.language,
    content,
    passwordHash,
    input.maxViews || null,
    sha256(ownerToken),
    sha256(uploadToken),
    ip,
    now,
    expiresAt,
  )

  return { id, url: `/s/${id}`, ownerToken, uploadToken, expiresAt }
}

/** Looks up a share, deleting it on the spot if it has already expired. */
export async function findShare(id: string) {
  const row = db.prepare("SELECT * FROM shares WHERE id = ?").get(id) as ShareRow | undefined
  if (!row) return null
  if (row.expires_at <= Date.now()) {
    await deleteShare(row.id)
    return null
  }
  return row
}

export function isViewable(row: ShareRow) {
  return row.status === "ready" && (row.max_views === null || row.views < row.max_views)
}

/** A share needs an explicit "open" step when it is password protected or view-limited. */
export function isGated(row: ShareRow) {
  return row.password_hash !== null || row.max_views !== null
}

export function gateInfo(row: ShareRow): ShareGateDTO {
  return {
    id: row.id,
    hasPassword: row.password_hash !== null,
    maxViews: row.max_views,
    viewsLeft: row.max_views === null ? null : row.max_views - row.views,
    expiresAt: row.expires_at,
    fileCount: (db.prepare("SELECT COUNT(*) AS n FROM files WHERE share_id = ?").get(row.id) as { n: number }).n,
  }
}

export async function checkPassword(row: ShareRow, password: string | undefined) {
  if (!row.password_hash) return true
  if (!password) return false
  return bcrypt.compare(password, row.password_hash)
}

/**
 * Consumes one view and returns everything needed to render the share.
 * Returns null when the view limit was reached by someone else first.
 */
export function openShare(row: ShareRow): ShareDTO | null {
  const updated = db
    .prepare(
      `UPDATE shares SET views = views + 1
       WHERE id = ? AND status = 'ready' AND (max_views IS NULL OR views < max_views)
       RETURNING views, expires_at`,
    )
    .get(row.id) as { views: number; expires_at: number } | undefined
  if (!updated) return null

  let expiresAt = updated.expires_at
  const burned = row.max_views !== null && updated.views >= row.max_views
  if (burned) {
    // Last allowed view: keep the files around just long enough to download.
    expiresAt = Math.min(expiresAt, Date.now() + BURN_GRACE_SECONDS * 1000)
    db.prepare("UPDATE shares SET expires_at = ? WHERE id = ?").run(expiresAt, row.id)
  }

  const token = createAccessToken(row.id, Math.min(expiresAt, Date.now() + ACCESS_TOKEN_TTL_MS))
  const files = (db.prepare("SELECT * FROM files WHERE share_id = ? ORDER BY created_at").all(row.id) as FileRow[]).map(
    (f): ShareFileDTO => {
      const base = `/api/shares/${row.id}/files/${f.id}?t=${encodeURIComponent(token)}`
      return {
        id: f.id,
        name: f.name,
        size: f.size,
        mime: f.mime,
        downloadUrl: base,
        previewUrl: PREVIEWABLE.has(f.mime) ? `${base}&inline=1` : null,
      }
    },
  )

  return {
    id: row.id,
    title: row.title,
    mode: row.mode,
    language: row.language,
    content: row.content,
    createdAt: row.created_at,
    expiresAt,
    views: updated.views,
    maxViews: row.max_views,
    hasPassword: row.password_hash !== null,
    files,
    totalBytes: row.total_bytes,
    burned,
  }
}

export function verifyUploadToken(row: ShareRow, token: string | null) {
  return !!token && safeEqual(sha256(token), row.upload_token_hash)
}

export function verifyOwnerToken(row: ShareRow, token: string | null) {
  return !!token && safeEqual(sha256(token), row.owner_token_hash)
}

function sanitizeFileName(name: string) {
  const cleaned = name
    .replace(/[\\/]/g, "_")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(-200)
  return cleaned || "file"
}

export async function addFile(
  row: ShareRow,
  rawName: string,
  mime: string,
  body: ReadableStream<Uint8Array>,
  declaredBytes: number,
) {
  if (row.status !== "pending") throw new ShareError("This share no longer accepts uploads", 409)
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM files WHERE share_id = ?").get(row.id) as { n: number }
  if (n >= LIMITS.maxFilesPerShare) throw new ShareError(`At most ${LIMITS.maxFilesPerShare} files per share`)

  const current = (db.prepare("SELECT total_bytes FROM shares WHERE id = ?").get(row.id) as { total_bytes: number })
    .total_bytes
  const budget = Math.min(LIMITS.maxFileBytes, LIMITS.maxShareBytes - current)
  if (declaredBytes > budget) throw new ShareError("File exceeds the size limit", 413)

  const id = fileId()
  let size: number
  try {
    size = await putObject(row.id, id, body, budget)
  } catch (err) {
    if (err instanceof UploadRejected) throw new ShareError(err.message, 413)
    throw err
  }

  // Re-check the share budget atomically in case uploads ran concurrently.
  const reserved = db
    .prepare("UPDATE shares SET total_bytes = total_bytes + ? WHERE id = ? AND total_bytes + ? <= ?")
    .run(size, row.id, size, LIMITS.maxShareBytes)
  if (reserved.changes === 0) {
    await deleteObject(row.id, id)
    throw new ShareError("Files exceed the 500 MB share limit", 413)
  }

  const name = sanitizeFileName(rawName)
  const safeMime = /^[\w.+-]+\/[\w.+-]+$/.test(mime) ? mime.toLowerCase() : "application/octet-stream"
  db.prepare("INSERT INTO files (id, share_id, name, size, mime, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    id,
    row.id,
    name,
    size,
    safeMime,
    Date.now(),
  )
  return { id, name, size, mime: safeMime }
}

export function finalizeShare(row: ShareRow) {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM files WHERE share_id = ?").get(row.id) as { n: number }
  if (n === 0 && !row.content) throw new ShareError("No files were uploaded")
  db.prepare("UPDATE shares SET status = 'ready' WHERE id = ?").run(row.id)
}

export function findFile(shareId: string, id: string) {
  return db.prepare("SELECT * FROM files WHERE share_id = ? AND id = ?").get(shareId, id) as FileRow | undefined
}

export function recordDownload(id: string) {
  db.prepare("UPDATE files SET downloads = downloads + 1 WHERE id = ?").run(id)
}

export async function deleteShare(id: string) {
  await deleteShareObjects(id)
  db.prepare("DELETE FROM shares WHERE id = ?").run(id)
}

/** Deletes expired shares, used-up shares past their grace window, and abandoned uploads. */
export async function cleanupExpired() {
  const now = Date.now()
  const rows = db
    .prepare("SELECT id FROM shares WHERE expires_at <= ? OR (status = 'pending' AND created_at <= ?)")
    .all(now, now - PENDING_TTL_MS) as { id: string }[]
  for (const { id } of rows) await deleteShare(id)
  return rows.length
}
