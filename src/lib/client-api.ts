import type { ApiError, CreateShareResponse, ShareDTO } from "@/lib/types"

async function errorFrom(res: Response) {
  const body = (await res.json().catch(() => null)) as ApiError | null
  return new Error(body?.error ?? `Request failed (${res.status})`)
}

export async function createShare(body: unknown): Promise<CreateShareResponse> {
  const res = await fetch("/api/shares", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json()
}

/** Uploads one file with progress via XHR (fetch has no upload progress). */
export function uploadFile(
  shareId: string,
  uploadToken: string,
  file: File,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", `/api/shares/${shareId}/files?name=${encodeURIComponent(file.name)}`)
    xhr.setRequestHeader("authorization", `Bearer ${uploadToken}`)
    xhr.setRequestHeader("content-type", file.type || "application/octet-stream")
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let message = `Upload failed (${xhr.status})`
      try {
        message = (JSON.parse(xhr.responseText) as ApiError).error ?? message
      } catch {}
      reject(new Error(`${file.name}: ${message}`))
    }
    xhr.onerror = () => reject(new Error(`${file.name}: network error`))
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"))
    signal?.addEventListener("abort", () => xhr.abort())
    xhr.send(file)
  })
}

export async function finalizeShare(shareId: string, uploadToken: string) {
  const res = await fetch(`/api/shares/${shareId}/finalize`, {
    method: "POST",
    headers: { authorization: `Bearer ${uploadToken}` },
  })
  if (!res.ok) throw await errorFrom(res)
}

export async function openShare(shareId: string, password?: string): Promise<ShareDTO> {
  const res = await fetch(`/api/shares/${shareId}/open`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password }),
  })
  if (!res.ok) {
    const err = await errorFrom(res)
    ;(err as Error & { status?: number }).status = res.status
    throw err
  }
  return res.json()
}

export async function deleteShare(shareId: string, ownerToken: string) {
  const res = await fetch(`/api/shares/${shareId}`, {
    method: "DELETE",
    headers: { "x-owner-token": ownerToken },
  })
  if (!res.ok && res.status !== 404) throw await errorFrom(res)
}
