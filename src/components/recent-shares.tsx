"use client"

import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUpRight, History, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { CopyButton } from "@/components/copy-button"
import { Countdown, ExpiryRing } from "@/components/countdown"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useRecentShares } from "@/hooks/use-recent-shares"
import { deleteShare } from "@/lib/client-api"

export function RecentShares() {
  const { shares, remove } = useRecentShares()
  if (shares.length === 0) return null

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-10"
      aria-labelledby="recent-heading"
    >
      <div className="mb-3 flex items-center gap-2 px-1">
        <History className="size-4 text-muted-foreground" />
        <h2 id="recent-heading" className="text-sm font-medium text-muted-foreground">
          Your recent drops <span className="text-xs">(stored only in this browser)</span>
        </h2>
      </div>
      <ul className="glass divide-y divide-border overflow-hidden rounded-2xl">
        <AnimatePresence initial={false}>
          {shares.map((share) => (
            <motion.li
              key={share.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <ExpiryRing from={share.createdAt} to={share.expiresAt} className="size-8 shrink-0 text-foreground" />
                <div className="min-w-0 flex-1">
                  <Link href={`/s/${share.id}`} className="block truncate text-sm font-medium hover:underline">
                    {share.title || "Untitled drop"}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    <span className="font-mono">{share.id}</span>
                    {share.summary && ` · ${share.summary}`} · vanishes in{" "}
                    <Countdown to={share.expiresAt} onExpire={() => remove(share.id)} />
                  </p>
                </div>
                <CopyButton
                  value={() => `${window.location.origin}/s/${share.id}`}
                  label=""
                  variant="ghost"
                  size="icon"
                  aria-label="Copy link"
                />
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Link
                        href={`/s/${share.id}`}
                        aria-label="Open"
                        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      />
                    }
                  >
                    <ArrowUpRight className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>Open</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete now"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={async () => {
                          try {
                            await deleteShare(share.id, share.ownerToken)
                            remove(share.id)
                            toast.success("Drop deleted")
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : "Couldn't delete")
                          }
                        }}
                      />
                    }
                  >
                    <Trash2 className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>Delete now</TooltipContent>
                </Tooltip>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </motion.section>
  )
}
