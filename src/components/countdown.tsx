"use client"

import { useEffect, useSyncExternalStore } from "react"
import { formatRemaining } from "@/lib/format"

// One shared 1s ticker for every countdown on the page.
let now = 0
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!timer) {
    now = Date.now()
    timer = setInterval(() => {
      now = Date.now()
      listeners.forEach((l) => l())
    }, 1000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

/** Current time, ticking every second; null during SSR and hydration. */
export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => (now ||= Date.now()),
    () => null,
  )
}

export function Countdown({ to, onExpire }: { to: number; onExpire?: () => void }) {
  const now = useNow()
  const remaining = now === null ? null : to - now
  useEffect(() => {
    if (remaining !== null && remaining <= 0) onExpire?.()
  }, [remaining, onExpire])
  return <span className="tabular-nums">{remaining === null ? "—" : formatRemaining(remaining)}</span>
}

/** Ring that drains as the share approaches its expiry. */
export function ExpiryRing({ from, to, className }: { from: number; to: number; className?: string }) {
  const now = useNow()
  const fraction = now === null ? 1 : Math.max(0, Math.min(1, (to - now) / (to - from)))
  const r = 9
  const c = 2 * Math.PI * r
  const tone = fraction > 0.25 ? "var(--brand-2)" : fraction > 0.08 ? "oklch(0.8 0.16 75)" : "var(--destructive)"
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
      <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke={tone}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - fraction)}
        transform="rotate(-90 12 12)"
        style={{ transition: "stroke-dashoffset 1s linear" }}
      />
    </svg>
  )
}
