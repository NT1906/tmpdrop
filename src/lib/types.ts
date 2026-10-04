export type ShareMode = "text" | "code"

export interface ShareFileDTO {
  id: string
  name: string
  size: number
  mime: string
  downloadUrl: string
  /** Present only for types that are safe to render inline (raster images, PDF). */
  previewUrl: string | null
}

export interface ShareDTO {
  id: string
  title: string | null
  mode: ShareMode
  language: string
  content: string | null
  createdAt: number
  expiresAt: number
  views: number
  maxViews: number | null
  hasPassword: boolean
  files: ShareFileDTO[]
  totalBytes: number
  /** True when this open used up the last allowed view. */
  burned: boolean
}

/** What a gated share reveals before it is opened. */
export interface ShareGateDTO {
  id: string
  hasPassword: boolean
  maxViews: number | null
  viewsLeft: number | null
  expiresAt: number
  fileCount: number
}

export interface CreateShareResponse {
  id: string
  url: string
  ownerToken: string
  uploadToken: string
  expiresAt: number
}

export interface ApiError {
  error: string
}
