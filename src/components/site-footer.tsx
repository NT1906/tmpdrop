import { Logo } from "@/components/logo"

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-5xl px-4 pb-10">
      <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row">
        <Logo className="text-foreground" />
        <p>No accounts. No tracking. Everything self-destructs.</p>
      </div>
    </footer>
  )
}
