"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { Download, ExternalLink, FolderDown } from "lucide-react"
import { FileIcon } from "@/components/file-icon"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { formatBytes } from "@/lib/format"
import type { ShareFileDTO } from "@/lib/types"

function triggerDownload(url: string) {
  const a = document.createElement("a")
  a.href = url
  a.download = ""
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export function FileGrid({ files }: { files: ShareFileDTO[] }) {
  const [lightbox, setLightbox] = useState<ShareFileDTO | null>(null)
  const total = files.reduce((sum, f) => sum + f.size, 0)

  return (
    <section aria-labelledby="files-heading">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 id="files-heading" className="text-sm font-medium">
          {files.length} file{files.length > 1 && "s"}{" "}
          <span className="font-normal text-muted-foreground">· {formatBytes(total)}</span>
        </h2>
        {files.length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="rounded-lg"
            onClick={() => files.forEach((f, i) => setTimeout(() => triggerDownload(f.downloadUrl), i * 400))}
          >
            <FolderDown className="size-4" /> Download all
          </Button>
        )}
      </div>

      <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((file, i) => {
          const isImage = file.previewUrl && file.mime.startsWith("image/")
          const isPdf = file.previewUrl && file.mime === "application/pdf"
          return (
            <motion.li
              key={file.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="glass group overflow-hidden rounded-2xl"
            >
              {isImage && (
                <button
                  type="button"
                  onClick={() => setLightbox(file)}
                  className="block aspect-video w-full overflow-hidden border-b border-border bg-muted/40"
                  aria-label={`Preview ${file.name}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- signed, short-lived URLs */}
                  <img
                    src={file.previewUrl!}
                    alt={file.name}
                    loading="lazy"
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </button>
              )}
              <div className="flex items-center gap-3 p-3">
                <FileIcon name={file.name} mime={file.mime} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
                {isPdf && (
                  <a
                    href={file.previewUrl!}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${file.name} in a new tab`}
                    className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                )}
                <a
                  href={file.downloadUrl}
                  download
                  aria-label={`Download ${file.name}`}
                  className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-brand to-brand-2 text-white shadow-md shadow-brand/20 transition hover:scale-105 hover:shadow-brand/40"
                >
                  <Download className="size-4" />
                </a>
              </div>
            </motion.li>
          )
        })}
      </ul>

      <Dialog open={!!lightbox} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent className="max-w-[min(92vw,1100px)] p-2 sm:max-w-[min(92vw,1100px)]">
          <DialogTitle className="sr-only">{lightbox?.name}</DialogTitle>
          {lightbox && (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lightbox.previewUrl!} alt={lightbox.name} className="max-h-[80vh] w-full rounded-lg object-contain" />
              <div className="flex items-center justify-between gap-2 px-2 pb-1">
                <p className="truncate text-sm text-muted-foreground">{lightbox.name}</p>
                <a href={lightbox.downloadUrl} download className="flex items-center gap-1.5 text-sm font-medium text-brand">
                  <Download className="size-4" /> Download
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
