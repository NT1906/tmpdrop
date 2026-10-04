// Limits and options shared by the client and the server.

export const MB = 1024 * 1024

export const LIMITS = {
  maxFileBytes: 100 * MB,
  maxShareBytes: 500 * MB,
  maxTextBytes: 5 * MB,
  maxFilesPerShare: 20,
  maxExpirySeconds: 7 * 24 * 60 * 60,
  sharesPerMinutePerIp: 10,
  maxPasswordLength: 128,
  maxTitleLength: 120,
} as const

export const EXPIRY_OPTIONS = [
  { value: "1h", label: "1 hour", short: "1h", seconds: 60 * 60 },
  { value: "6h", label: "6 hours", short: "6h", seconds: 6 * 60 * 60 },
  { value: "24h", label: "24 hours", short: "24h", seconds: 24 * 60 * 60 },
  { value: "7d", label: "7 days", short: "7d", seconds: 7 * 24 * 60 * 60 },
] as const

export type ExpiryValue = (typeof EXPIRY_OPTIONS)[number]["value"]

export const VIEW_LIMIT_OPTIONS = [
  { value: 0, label: "Unlimited", short: "∞" },
  { value: 1, label: "1 view", short: "1" },
  { value: 5, label: "5 views", short: "5" },
  { value: 10, label: "10 views", short: "10" },
] as const

/** After the last allowed view, files stay downloadable for this long. */
export const BURN_GRACE_SECONDS = 15 * 60

/** Extensions rejected outright: executables and script hosts. */
export const BLOCKED_EXTENSIONS = new Set([
  "exe", "msi", "msp", "bat", "cmd", "com", "scr", "pif", "cpl", "dll", "sys",
  "vbs", "vbe", "wsf", "wsh", "hta", "ps1", "psm1", "reg", "lnk", "jar", "apk",
  "app",
])

export function fileExtension(name: string) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ""
}

export function isBlockedFile(name: string) {
  return BLOCKED_EXTENSIONS.has(fileExtension(name))
}
