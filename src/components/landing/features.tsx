"use client"

import { motion } from "motion/react"
import { Code2, Eye, Flame, FolderUp, KeyRound, QrCode } from "lucide-react"
import { SpotlightCard } from "@/components/spotlight-card"
import { cn } from "@/lib/utils"

const FEATURES = [
  {
    icon: Code2,
    title: "A real code editor",
    body: "Monaco — the editor behind VS Code — with highlighting for 30 languages, from Python to Rust.",
    tone: "from-violet-500/20 to-fuchsia-500/10 text-violet-500",
    span: "md:col-span-2",
  },
  {
    icon: FolderUp,
    title: "Drag in anything",
    body: "PDFs, images, ZIPs, docs. Up to 100 MB per file with live upload progress.",
    tone: "from-sky-500/20 to-cyan-500/10 text-sky-500",
    span: "",
  },
  {
    icon: Flame,
    title: "Burn after reading",
    body: "Limit a drop to 1, 5 or 10 views. Once used up, it's gone for good.",
    tone: "from-orange-500/20 to-rose-500/10 text-orange-500",
    span: "",
  },
  {
    icon: KeyRound,
    title: "Password lock",
    body: "Add a password and content stays sealed until someone enters it. Hashed with bcrypt.",
    tone: "from-emerald-500/20 to-teal-500/10 text-emerald-500",
    span: "",
  },
  {
    icon: QrCode,
    title: "QR handoff",
    body: "Move a file from laptop to phone by scanning the code. No cables, no chat apps.",
    tone: "from-pink-500/20 to-purple-500/10 text-pink-500",
    span: "",
  },
  {
    icon: Eye,
    title: "Previews built in",
    body: "Images and PDFs preview right in the page; code renders with syntax highlighting.",
    tone: "from-amber-500/20 to-yellow-500/10 text-amber-500",
    span: "md:col-span-2",
  },
]

export function Features() {
  return (
    <section className="mt-28" aria-labelledby="features-heading">
      <SectionHeading id="features-heading" eyebrow="Features" title="Everything you need. Nothing that lingers." />
      <div className="mt-10 grid gap-4 md:grid-cols-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: (i % 3) * 0.08, duration: 0.5 }}
            className={f.span}
          >
            <SpotlightCard className="h-full p-6">
              <span
                className={cn("flex size-11 items-center justify-center rounded-xl bg-linear-to-br", f.tone)}
              >
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{f.body}</p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <p className="text-gradient text-sm font-semibold tracking-wide uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
    </div>
  )
}
