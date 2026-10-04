"use client"

import { useCallback, useSyncExternalStore } from "react"

export interface RecentShare {
  id: string
  title: string | null
  createdAt: number
  expiresAt: number
  ownerToken: string
  summary: string
}

const KEY = "tmpdrop:recent"
const EVENT = "tmpdrop:recent-change"
const EMPTY: RecentShare[] = []

let cacheRaw: string | null = null
let cacheValue: RecentShare[] = EMPTY

function read(): RecentShare[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return EMPTY
  }
  if (raw === cacheRaw) return cacheValue
  cacheRaw = raw
  try {
    const parsed = JSON.parse(raw ?? "[]") as RecentShare[]
    cacheValue = parsed.filter((s) => s.expiresAt > Date.now())
  } catch {
    cacheValue = EMPTY
  }
  return cacheValue
}

function write(list: RecentShare[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)))
  } catch {
    // Storage unavailable (private mode): recents simply aren't remembered.
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener("storage", callback)
  }
}

export function useRecentShares() {
  const shares = useSyncExternalStore(subscribe, read, () => EMPTY)

  const add = useCallback((share: RecentShare) => {
    write([share, ...read().filter((s) => s.id !== share.id)])
  }, [])

  const remove = useCallback((id: string) => {
    write(read().filter((s) => s.id !== id))
  }, [])

  return { shares, add, remove }
}

const noopSubscribe = () => () => {}

/** `window.location.origin` on the client, "" during SSR. */
export function useOrigin() {
  return useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "")
}
