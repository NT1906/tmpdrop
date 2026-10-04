"use client"

import { cn } from "@/lib/utils"

/** Glass card with a soft highlight that follows the cursor. */
export function SpotlightCard({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`)
        e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`)
      }}
      className={cn("glass group/spot relative overflow-hidden rounded-2xl", className)}
      {...props}
    >
      <div className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100" />
      <div className="relative">{children}</div>
    </div>
  )
}
