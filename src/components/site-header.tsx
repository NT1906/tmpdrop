import Link from "next/link"
import { Plus } from "lucide-react"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3">
      <div className="glass mx-auto flex h-14 max-w-5xl items-center justify-between rounded-2xl bg-background/50 px-3 sm:px-4">
        <Link href="/" aria-label="tmpdrop home" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/#how"
            className={cn(buttonVariants({ variant: "ghost" }), "hidden text-muted-foreground sm:inline-flex")}
          >
            How it works
          </Link>
          <Link
            href="/#limits"
            className={cn(buttonVariants({ variant: "ghost" }), "hidden text-muted-foreground sm:inline-flex")}
          >
            Limits
          </Link>
          <ThemeToggle />
          <Link href="/" className={cn(buttonVariants(), "ml-1 gap-1.5 rounded-lg")}>
            <Plus className="size-4" />
            New drop
          </Link>
        </nav>
      </div>
    </header>
  )
}
