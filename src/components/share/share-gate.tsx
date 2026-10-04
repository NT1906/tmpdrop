"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Flame, Loader2, Lock, Paperclip, Timer } from "lucide-react"
import { Countdown } from "@/components/countdown"
import { Input } from "@/components/ui/input"
import { openShare } from "@/lib/client-api"
import type { ShareDTO, ShareGateDTO } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ShareViewer } from "./share-viewer"

export function ShareGate({ gate }: { gate: ShareGateDTO }) {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [share, setShare] = useState<ShareDTO | null>(null)
  const [shake, setShake] = useState(0)

  const reveal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (gate.hasPassword && !password) return
    setBusy(true)
    setError(null)
    try {
      setShare(await openShare(gate.id, gate.hasPassword ? password : undefined))
    } catch (err) {
      const status = (err as { status?: number }).status
      if (status === 404) return router.refresh()
      setError(err instanceof Error ? err.message : "Something went wrong")
      setShake((n) => n + 1)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AnimatePresence mode="wait">
      {share ? (
        <motion.div key="share" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <ShareViewer share={share} />
        </motion.div>
      ) : (
        <motion.form
          key="gate"
          onSubmit={reveal}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
          className="glass mx-auto max-w-md rounded-3xl p-8 text-center"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="relative mx-auto flex size-20 items-center justify-center"
          >
            <div className="absolute inset-0 rounded-3xl bg-linear-to-br from-brand to-brand-2 opacity-40 blur-xl" />
            <div className="relative flex size-20 items-center justify-center rounded-3xl bg-linear-to-br from-brand via-brand-3 to-brand-2 text-white shadow-xl">
              {gate.hasPassword ? <Lock className="size-9" /> : <Flame className="size-9" />}
            </div>
          </motion.div>

          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            {gate.hasPassword ? "This drop is locked" : "Burn-after-reading drop"}
          </h1>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">
            {gate.hasPassword
              ? "Enter the password the sender gave you to reveal its contents."
              : "Opening this drop uses up one of its limited views."}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-2.5 py-1">
              <Timer className="size-3.5" /> <Countdown to={gate.expiresAt} onExpire={() => router.refresh()} />
            </span>
            {gate.viewsLeft !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-orange-600 dark:text-orange-400">
                <Flame className="size-3.5" /> {gate.viewsLeft} view{gate.viewsLeft !== 1 && "s"} left
              </span>
            )}
            {gate.fileCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-2.5 py-1">
                <Paperclip className="size-3.5" /> {gate.fileCount} file{gate.fileCount > 1 && "s"}
              </span>
            )}
          </div>

          {gate.hasPassword && (
            <motion.div
              key={shake}
              animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <Input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(null)
                }}
                placeholder="Password"
                aria-invalid={!!error}
                aria-label="Password"
                className={cn("h-11 rounded-xl text-center")}
              />
            </motion.div>
          )}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                role="alert"
                className="mt-2 text-sm text-destructive"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={busy || (gate.hasPassword && !password)}
            className="group mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand via-brand-3 to-brand-2 font-semibold text-white shadow-lg shadow-brand/25 transition hover:shadow-brand/40 disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                {gate.hasPassword ? "Unlock" : "Reveal drop"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
