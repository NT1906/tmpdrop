import "server-only"
import fs from "node:fs"
import fsp from "node:fs/promises"
import path from "node:path"
import { once } from "node:events"
import { Readable } from "node:stream"
import { finished } from "node:stream/promises"
import { UPLOAD_DIR } from "./paths"

// Object storage on local disk: one directory per share, one object per file.
// Swap these four functions for S3/R2 calls to move to real object storage.

function objectPath(shareId: string, fileId: string) {
  return path.join(UPLOAD_DIR, shareId, fileId)
}

export class UploadRejected extends Error {}

// Windows PE ("MZ") and ELF binaries are rejected even when renamed.
function isExecutableHeader(chunk: Buffer) {
  if (chunk.length >= 2 && chunk[0] === 0x4d && chunk[1] === 0x5a) return true
  return chunk.length >= 4 && chunk[0] === 0x7f && chunk.subarray(1, 4).toString() === "ELF"
}

/** Streams a request body to disk, aborting once it exceeds `maxBytes`. Returns bytes written. */
export async function putObject(
  shareId: string,
  fileId: string,
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
) {
  const target = objectPath(shareId, fileId)
  await fsp.mkdir(path.dirname(target), { recursive: true })

  // Read manually rather than via Readable.fromWeb: on rejection we just stop
  // reading and release the lock. Cancelling the request stream makes Next.js
  // throw an uncaught "ReadableStream is already closed" when it finishes.
  const reader = body.getReader()
  const out = fs.createWriteStream(target)
  let written = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = Buffer.from(value.buffer, value.byteOffset, value.byteLength)
      if (written === 0 && isExecutableHeader(chunk)) throw new UploadRejected("Executable files are not allowed")
      written += chunk.length
      if (written > maxBytes) throw new UploadRejected("File exceeds the size limit")
      if (!out.write(chunk)) await once(out, "drain")
    }
    out.end()
    await finished(out)
  } catch (err) {
    out.destroy()
    await fsp.rm(target, { force: true })
    throw err
  } finally {
    reader.releaseLock()
  }
  return written
}

export function getObjectStream(shareId: string, fileId: string) {
  const stream = fs.createReadStream(objectPath(shareId, fileId))
  return Readable.toWeb(stream) as ReadableStream<Uint8Array>
}

export async function deleteObject(shareId: string, fileId: string) {
  await fsp.rm(objectPath(shareId, fileId), { force: true })
}

export async function deleteShareObjects(shareId: string) {
  await fsp.rm(path.join(UPLOAD_DIR, shareId), { recursive: true, force: true })
}
