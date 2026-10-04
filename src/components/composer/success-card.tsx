"use client"

import { useEffect } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { QRCodeSVG } from "qrcode.react"
import { ArrowUpRight, CalendarClock, Eye, Flame, Lock, Plus, Sparkles } from "lucide-react"
import { CopyButton } from "@/components/copy-button"
import { Countdown } from "@/components/countdown"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

export interface CreatedShare {
  id: string
  url: string
  expiresAt: number
  maxViews: number
  hasPassword: boolean
}

async function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const confetti = (await import("canvas-confetti")).default
  const colors = ["#8b5cf6", "#22d3ee", "#ec4899", "#ffffff"]
  confetti({ particleCount: 70, spread: 75, origin: { y: 0.35 }, colors, scalar: 0.9 })
  setTimeout(() => confetti({ particleCount: 40, spread: 110, origin: { y: 0.4 }, colors, scalar: 0.7 }), 180)
}

export function SuccessCard({ share, onReset }: { share: CreatedShare; onReset: () => void }) {
  useEffect(() => {
    void celebrate()
  }, [])

  const display = share.url.replace(/^https?:\/\//, "")

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
      className="glass overflow-hidden rounded-3xl"
    >
      <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Sparkles className="size-3.5" /> Your drop is live
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Share this link</h2>
          <p className="mt-1 text-muted-foreground">Anyone with it can open the drop — until it vanishes.</p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <div className="flex h-12 min-w-0 flex-1 items-center rounded-xl border border-border bg-background/60 px-4 font-mono text-sm">
              <span className="truncate">
                {display.slice(0, display.length - share.id.length)}
                <span className="text-gradient font-semibold">{share.id}</span>
              </span>
            </div>
            <CopyButton value={share.url} label="Copy link" size="lg" className="h-12 rounded-xl px-5" />
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background/40 p-3">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <CalendarClock className="size-4" /> Expires in
              </dt>
              <dd className="mt-1 font-medium">
                <Countdown to={share.expiresAt} />
                <span className="block text-xs font-normal text-muted-foreground">{formatDateTime(share.expiresAt)}</span>
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-background/40 p-3">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                {share.maxViews ? <Flame className="size-4" /> : <Eye className="size-4" />} Views
              </dt>
              <dd className="mt-1 font-medium">{share.maxViews ? `Burns after ${share.maxViews}` : "Unlimited"}</dd>
            </div>
            <div className="rounded-xl border border-border bg-background/40 p-3">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Lock className="size-4" /> Access
              </dt>
              <dd className="mt-1 font-medium">{share.hasPassword ? "Password" : "Anyone with link"}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href={`/s/${share.id}`}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-xl px-4")}
            >
              Open drop <ArrowUpRight className="size-4" />
            </Link>
            <Button variant="ghost" size="lg" className="h-10 rounded-xl px-4" onClick={onReset}>
              <Plus className="size-4" /> New drop
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, rotate: -4, scale: 0.9 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{ delay: 0.15, type: "spring", bounce: 0.35 }}
          className="flex flex-col items-center gap-3 justify-self-center"
        >
          <div className="relative rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
            <QRCodeSVG value={share.url} size={168} level="M" marginSize={0} fgColor="#151325" />
            <div className="absolute -inset-px -z-10 rounded-2xl bg-linear-to-br from-brand via-brand-3 to-brand-2 opacity-60 blur-xl" />
          </div>
          <p className="text-xs text-muted-foreground">Scan to open on your phone</p>
        </motion.div>
      </div>
    </motion.div>
  )
}
