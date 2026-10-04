"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { Eye, Flame, Lock, Paperclip, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { CopyButton } from "@/components/copy-button"
import { Countdown, ExpiryRing } from "@/components/countdown"
import { Button } from "@/components/ui/button"
import { useOrigin, useRecentShares } from "@/hooks/use-recent-shares"
import { deleteShare } from "@/lib/client-api"
import { formatDateTime } from "@/lib/format"
import type { ShareDTO } from "@/lib/types"
import { ContentPanel } from "./content-panel"
import { FileGrid } from "./file-grid"
import { QrDialog } from "./qr-dialog"

export function ShareViewer({ share }: { share: ShareDTO }) {
  const router = useRouter()
  const { shares, remove } = useRecentShares()
  const ownerToken = shares.find((s) => s.id === share.id)?.ownerToken ?? null
  const url = `${useOrigin()}/s/${share.id}`

  const onDelete = async () => {
    if (!ownerToken) return
    try {
      await deleteShare(share.id, ownerToken)
      remove(share.id)
      toast.success("Drop deleted")
      router.push("/")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't delete")
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <header className="glass flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-muted-foreground">tmpdrop / {share.id}</p>
          <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {share.title || "Untitled drop"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Chip>
              <Eye className="size-3.5" />
              {share.maxViews ? `${share.views} of ${share.maxViews} views` : `${share.views} view${share.views !== 1 ? "s" : ""}`}
            </Chip>
            {share.files.length > 0 && (
              <Chip>
                <Paperclip className="size-3.5" />
                {share.files.length} file{share.files.length > 1 && "s"}
              </Chip>
            )}
            {share.hasPassword && (
              <Chip>
                <Lock className="size-3.5" /> Password
              </Chip>
            )}
            <span className="text-muted-foreground">Created {formatDateTime(share.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/50 px-4 py-3">
          <ExpiryRing from={share.createdAt} to={share.expiresAt} className="size-10 text-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">Vanishes in</p>
            <p className="text-lg font-semibold">
              <Countdown to={share.expiresAt} onExpire={() => router.refresh()} />
            </p>
          </div>
        </div>
      </header>

      {share.burned && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-start gap-3 rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4 text-sm"
        >
          <Flame className="mt-0.5 size-5 shrink-0 text-orange-500" />
          <p>
            <span className="font-semibold">This was the last view.</span>{" "}
            <span className="text-muted-foreground">
              Nobody else can open this drop. Download what you need — files are deleted in{" "}
              <Countdown to={share.expiresAt} />.
            </span>
          </p>
        </motion.div>
      )}

      {share.content !== null && <ContentPanel share={{ ...share, content: share.content }} />}
      {share.files.length > 0 && <FileGrid files={share.files} />}

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <CopyButton value={url} label="Copy link" variant="outline" className="rounded-xl" />
        <QrDialog url={url} />
        {ownerToken && (
          <Button variant="destructive" className="rounded-xl" onClick={onDelete}>
            <Trash2 className="size-4" /> Delete now
          </Button>
        )}
        <Link href="/" className="ml-auto text-sm text-muted-foreground hover:text-foreground">
          Create your own drop →
        </Link>
      </div>
    </motion.div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-2.5 py-1 font-medium">
      {children}
    </span>
  )
}
