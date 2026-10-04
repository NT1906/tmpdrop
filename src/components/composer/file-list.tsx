"use client"

import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, X } from "lucide-react"
import { FileIcon } from "@/components/file-icon"
import { formatBytes } from "@/lib/format"

export interface PendingFile {
  key: string
  file: File
  progress: number
  status: "idle" | "uploading" | "done" | "error"
}

export function FileList({
  files,
  onRemove,
  disabled,
}: {
  files: PendingFile[]
  onRemove: (key: string) => void
  disabled?: boolean
}) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      <AnimatePresence initial={false}>
        {files.map((f) => (
          <motion.li
            key={f.key}
            layout
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-background/50 p-2.5 pr-2"
          >
            <FileIcon name={f.file.name} mime={f.file.type} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{f.file.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {f.status === "uploading"
                  ? `${Math.round(f.progress * 100)}% of ${formatBytes(f.file.size)}`
                  : formatBytes(f.file.size)}
              </p>
            </div>
            {f.status === "done" ? (
              <CheckCircle2 className="size-5 text-emerald-500" />
            ) : (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove(f.key)}
                aria-label={`Remove ${f.file.name}`}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
              >
                <X className="size-4" />
              </button>
            )}
            {f.status === "uploading" && (
              <motion.div
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-linear-to-r from-brand to-brand-2"
                animate={{ scaleX: f.progress }}
                initial={{ scaleX: 0 }}
                transition={{ ease: "linear", duration: 0.2 }}
              />
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
