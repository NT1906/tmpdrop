"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { useDropzone, type FileRejection } from "react-dropzone"
import {
  ArrowRight,
  Code2,
  Flame,
  KeyRound,
  Loader2,
  Paperclip,
  Timer,
  Type,
  UploadCloud,
} from "lucide-react"
import { toast } from "sonner"
import { CodeEditor } from "@/components/code-editor"
import { Segmented } from "@/components/segmented"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useRecentShares } from "@/hooks/use-recent-shares"
import { createShare, deleteShare, finalizeShare, uploadFile } from "@/lib/client-api"
import { EXPIRY_OPTIONS, LIMITS, VIEW_LIMIT_OPTIONS, isBlockedFile, type ExpiryValue } from "@/lib/config"
import { formatBytes } from "@/lib/format"
import { LANGUAGES, type LanguageId } from "@/lib/languages"
import type { ShareMode } from "@/lib/types"
import { cn } from "@/lib/utils"
import { FileList, type PendingFile } from "./file-list"
import { SuccessCard, type CreatedShare } from "./success-card"

const UPLOAD_CONCURRENCY = 3
const LANGUAGE_ITEMS = LANGUAGES.map((l) => ({ value: l.id, label: l.label }))

export function Composer() {
  const [title, setTitle] = useState("")
  const [mode, setMode] = useState<ShareMode>("text")
  const [language, setLanguage] = useState<LanguageId>("python")
  const [content, setContent] = useState("")
  const [files, setFiles] = useState<PendingFile[]>([])
  const [expiresIn, setExpiresIn] = useState<ExpiryValue>("24h")
  const [maxViews, setMaxViews] = useState<number>(0)
  const [passwordOn, setPasswordOn] = useState(false)
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<CreatedShare | null>(null)
  const { add: rememberShare } = useRecentShares()

  const totalBytes = files.reduce((sum, f) => sum + f.file.size, 0)
  const textBytes = new Blob([content]).size
  const hasContent = content.trim().length > 0
  const canSubmit = (hasContent || files.length > 0) && !busy && (!passwordOn || password.length > 0)
  const overallProgress = totalBytes
    ? files.reduce((sum, f) => sum + f.file.size * (f.status === "done" ? 1 : f.progress), 0) / totalBytes
    : 0

  const addFiles = useCallback((incoming: File[]) => {
    setFiles((current) => {
      const next = [...current]
      let total = current.reduce((sum, f) => sum + f.file.size, 0)
      for (const file of incoming) {
        if (isBlockedFile(file.name)) {
          toast.error(`${file.name}: executable files aren't allowed`)
          continue
        }
        if (file.size > LIMITS.maxFileBytes) {
          toast.error(`${file.name} is larger than ${formatBytes(LIMITS.maxFileBytes)}`)
          continue
        }
        if (next.length >= LIMITS.maxFilesPerShare) {
          toast.error(`A drop can hold at most ${LIMITS.maxFilesPerShare} files`)
          break
        }
        if (total + file.size > LIMITS.maxShareBytes) {
          toast.error(`Adding ${file.name} would exceed ${formatBytes(LIMITS.maxShareBytes)} per drop`)
          continue
        }
        total += file.size
        next.push({ key: crypto.randomUUID(), file, progress: 0, status: "idle" })
      }
      return next
    })
  }, [])

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      addFiles([...accepted, ...rejected.map((r) => r.file)])
    },
    [addFiles],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
    disabled: busy,
  })

  // Paste files from the clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const pasted = Array.from(e.clipboardData?.files ?? [])
      if (pasted.length && !busy && !created) {
        e.preventDefault()
        addFiles(pasted)
        toast.success(`Added ${pasted.length} file${pasted.length > 1 ? "s" : ""} from clipboard`)
      }
    }
    window.addEventListener("paste", onPaste)
    return () => window.removeEventListener("paste", onPaste)
  }, [addFiles, busy, created])

  const submitRef = useRef<() => void>(() => {})

  const submit = async () => {
    if (!canSubmit) return
    if (textBytes > LIMITS.maxTextBytes) {
      toast.error(`Text is larger than ${formatBytes(LIMITS.maxTextBytes)}`)
      return
    }

    setBusy(true)
    let share: Awaited<ReturnType<typeof createShare>> | null = null
    try {
      share = await createShare({
        title: title.trim() || undefined,
        mode,
        language: mode === "code" ? language : "plaintext",
        content: hasContent ? content : undefined,
        expiresIn,
        maxViews,
        password: passwordOn ? password : undefined,
        fileCount: files.length,
        totalBytes,
      })

      if (files.length) {
        const queue = [...files]
        const update = (key: string, patch: Partial<PendingFile>) =>
          setFiles((all) => all.map((f) => (f.key === key ? { ...f, ...patch } : f)))
        const worker = async () => {
          for (let item = queue.shift(); item; item = queue.shift()) {
            const { key, file } = item
            update(key, { status: "uploading", progress: 0 })
            await uploadFile(share!.id, share!.uploadToken, file, (progress) => update(key, { progress }))
            update(key, { status: "done", progress: 1 })
          }
        }
        await Promise.all(Array.from({ length: Math.min(UPLOAD_CONCURRENCY, files.length) }, worker))
        await finalizeShare(share.id, share.uploadToken)
      }

      const url = `${window.location.origin}${share.url}`
      rememberShare({
        id: share.id,
        title: title.trim() || null,
        createdAt: Date.now(),
        expiresAt: share.expiresAt,
        ownerToken: share.ownerToken,
        summary: [
          hasContent ? (mode === "code" ? LANGUAGES.find((l) => l.id === language)?.label : "Text") : null,
          files.length ? `${files.length} file${files.length > 1 ? "s" : ""}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
      })
      setCreated({ id: share.id, url, expiresAt: share.expiresAt, maxViews, hasPassword: passwordOn })
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
      if (share) void deleteShare(share.id, share.ownerToken).catch(() => {})
      setFiles((all) => all.map((f) => ({ ...f, status: "idle", progress: 0 })))
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    submitRef.current = submit
  })

  // ⌘/Ctrl + Enter from anywhere in the composer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submitRef.current()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const reset = () => {
    setCreated(null)
    setTitle("")
    setContent("")
    setFiles([])
    setPassword("")
    setPasswordOn(false)
    setMaxViews(0)
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {created ? (
        <SuccessCard key="success" share={created} onReset={reset} />
      ) : (
        <motion.div
          key="composer"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.35 }}
          className="glass overflow-hidden rounded-3xl"
        >
          <div {...getRootProps({ className: "relative outline-none" })}>
          <input {...getInputProps()} />

          {/* Header: title + mode */}
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, LIMITS.maxTitleLength))}
              placeholder="Untitled drop"
              aria-label="Title"
              className="min-w-0 flex-1 bg-transparent text-lg font-semibold tracking-tight outline-none placeholder:text-muted-foreground/60"
            />
            <div className="flex items-center gap-2">
              <AnimatePresence initial={false}>
                {mode === "code" && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="overflow-hidden"
                  >
                    <Select
                      items={LANGUAGE_ITEMS}
                      value={language}
                      onValueChange={(v) => v && setLanguage(v as LanguageId)}
                    >
                      <SelectTrigger className="h-10 w-36 rounded-xl" aria-label="Language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {LANGUAGE_ITEMS.map((l) => (
                          <SelectItem key={l.value} value={l.value}>
                            {l.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </motion.div>
                )}
              </AnimatePresence>
              <Segmented
                aria-label="Content type"
                value={mode}
                onChange={setMode}
                className="h-10"
                options={[
                  { value: "text", label: "Text", icon: <Type className="size-3.5" /> },
                  { value: "code", label: "Code", icon: <Code2 className="size-3.5" /> },
                ]}
              />
            </div>
          </div>

          {/* Editor */}
          <div className="relative h-[340px] sm:h-[380px]">
            {mode === "code" ? (
              <CodeEditor value={content} onChange={setContent} language={language} onSubmit={() => submitRef.current()} />
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste or type anything… notes, links, a secret, a recipe."
                aria-label="Text content"
                spellCheck={false}
                className="size-full resize-none bg-transparent p-5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/60"
              />
            )}
            <div className="pointer-events-none absolute right-4 bottom-3 rounded-md bg-background/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground backdrop-blur">
              <span className={cn(textBytes > LIMITS.maxTextBytes && "text-destructive")}>{formatBytes(textBytes)}</span>
              {" / "}
              {formatBytes(LIMITS.maxTextBytes)}
            </div>
          </div>

          {/* Files */}
          <div className="border-t border-border p-4 sm:p-5">
            {files.length === 0 ? (
              <button
                type="button"
                onClick={open}
                className="group flex w-full items-center gap-4 rounded-2xl border border-dashed border-border bg-background/30 p-4 text-left transition hover:border-brand/50 hover:bg-brand/5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-brand/15 to-brand-2/15 text-brand transition group-hover:scale-105">
                  <UploadCloud className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">Drop files here, paste, or browse</span>
                  <span className="block text-xs text-muted-foreground">
                    PDFs, images, ZIPs, docs — up to {formatBytes(LIMITS.maxFileBytes)} each,{" "}
                    {formatBytes(LIMITS.maxShareBytes)} per drop
                  </span>
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {files.length} file{files.length > 1 && "s"}{" "}
                    <span className="font-normal text-muted-foreground">
                      · {formatBytes(totalBytes)} of {formatBytes(LIMITS.maxShareBytes)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={open}
                    disabled={busy}
                    className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
                  >
                    <Paperclip className="size-3.5" /> Add more
                  </button>
                </div>
                <FileList
                  files={files}
                  disabled={busy}
                  onRemove={(key) => setFiles((all) => all.filter((f) => f.key !== key))}
                />
              </div>
            )}
          </div>

          {/* Options */}
          <div className="grid gap-4 border-t border-border p-4 sm:p-5 md:grid-cols-[auto_auto_1fr] md:items-end md:gap-6">
            <Option icon={<Timer className="size-3.5" />} label="Expires after">
              <Segmented
                aria-label="Expires after"
                size="sm"
                value={expiresIn}
                onChange={setExpiresIn}
                options={EXPIRY_OPTIONS.map((o) => ({ value: o.value, label: o.short }))}
                className="w-full md:w-auto"
              />
            </Option>
            <Option icon={<Flame className="size-3.5" />} label="Burn after views">
              <Segmented
                aria-label="Burn after views"
                size="sm"
                value={maxViews}
                onChange={setMaxViews}
                options={VIEW_LIMIT_OPTIONS.map((o) => ({ value: o.value, label: o.short }))}
                className="w-full md:w-auto"
              />
            </Option>
            <Option icon={<KeyRound className="size-3.5" />} label="Password">
              <div className="flex h-9 items-center gap-3">
                <Switch checked={passwordOn} onCheckedChange={setPasswordOn} aria-label="Require a password" />
                <AnimatePresence initial={false} mode="popLayout">
                  {passwordOn ? (
                    <motion.div
                      key="input"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      className="flex-1"
                    >
                      <Input
                        type="password"
                        autoFocus
                        value={password}
                        maxLength={LIMITS.maxPasswordLength}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Choose a password"
                        className="h-9 rounded-xl"
                      />
                    </motion.div>
                  ) : (
                    <motion.span
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-muted-foreground"
                    >
                      Anyone with the link
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </Option>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/30 p-4 sm:px-5">
            <p className="hidden text-xs text-muted-foreground sm:block">
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px]">⌘</kbd>{" "}
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px]">↵</kbd> to
              create
            </p>
            <CreateButton
              busy={busy}
              disabled={!canSubmit}
              progress={files.length ? overallProgress : null}
              onClick={submit}
            />
          </div>

          {/* Drag overlay */}
          <AnimatePresence>
            {isDragActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-brand bg-background/80 backdrop-blur-md"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                  className="flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-brand-2 text-white shadow-lg shadow-brand/30"
                >
                  <UploadCloud className="size-8" />
                </motion.div>
                <p className="text-lg font-semibold">Drop to add files</p>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Option({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {icon}
        {label}
      </p>
      {children}
    </div>
  )
}

function CreateButton({
  busy,
  disabled,
  progress,
  onClick,
}: {
  busy: boolean
  disabled: boolean
  progress: number | null
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      className={cn(
        "group relative ml-auto flex h-11 items-center gap-2 overflow-hidden rounded-xl px-6 text-sm font-semibold text-white shadow-lg transition-[opacity,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring",
        "bg-linear-to-r from-brand via-brand-3 to-brand-2 bg-[length:200%_100%] shadow-brand/25 hover:shadow-brand/40",
        disabled && !busy && "cursor-not-allowed opacity-50 shadow-none",
      )}
    >
      <span className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/25 to-transparent bg-[length:200%_100%] opacity-0 transition-opacity group-hover:opacity-100" />
      {busy && progress !== null && (
        <span
          className="absolute inset-y-0 left-0 bg-white/20 transition-[width] duration-200"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      )}
      <span className="relative flex items-center gap-2">
        {busy ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {progress !== null ? `Uploading ${Math.round(progress * 100)}%` : "Creating…"}
          </>
        ) : (
          <>
            Create link
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </span>
    </motion.button>
  )
}
