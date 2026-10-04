import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-7", className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--brand)" />
          <stop offset="0.55" stopColor="var(--brand-3)" />
          <stop offset="1" stopColor="var(--brand-2)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#logo-g)" />
      <path
        d="M16 7.5c3.2 4 6 7.3 6 10.6a6 6 0 1 1-12 0c0-3.3 2.8-6.6 6-10.6Z"
        fill="white"
        fillOpacity="0.95"
      />
      <path d="M13.2 18.6a2.9 2.9 0 0 0 2.6 2.6" stroke="var(--brand)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark />
      <span className="text-[1.05rem]">
        tmp<span className="text-gradient">drop</span>
      </span>
    </span>
  )
}
