import Link from "next/link"
import { Ghost } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center sm:py-32">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-brand/30 blur-3xl" />
        <Ghost className="relative size-20 animate-float text-brand" strokeWidth={1.25} />
      </div>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight sm:text-5xl">
        This drop has <span className="text-gradient font-serif font-normal italic">vanished</span>
      </h1>
      <p className="mt-4 max-w-md text-pretty text-muted-foreground">
        It expired, ran out of views, was deleted by its creator — or never existed. Either way, there&apos;s nothing
        left here.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-8 h-11 rounded-xl px-6")}>
        Create a new drop
      </Link>
    </div>
  )
}
