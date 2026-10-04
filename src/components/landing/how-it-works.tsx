"use client"

import { motion } from "motion/react"
import { ClipboardPaste, Link2, Trash2, Upload } from "lucide-react"
import { SectionHeading } from "./features"

const STEPS = [
  { icon: ClipboardPaste, title: "Paste", body: "Type or paste text and code." },
  { icon: Upload, title: "Upload", body: "Drag in files, or paste them." },
  { icon: Link2, title: "Share", body: "Copy the link or scan the QR." },
  { icon: Trash2, title: "Auto-delete", body: "Files and records are wiped on expiry." },
]

export function HowItWorks() {
  return (
    <section id="how" className="mt-28 scroll-mt-24" aria-labelledby="how-heading">
      <SectionHeading id="how-heading" eyebrow="How it works" title="Four steps. Zero leftovers." />
      <ol className="relative mt-12 grid gap-8 sm:grid-cols-4 sm:gap-4">
        <motion.div
          aria-hidden
          className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-px origin-left bg-linear-to-r from-brand via-brand-3 to-brand-2 sm:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        {STEPS.map((step, i) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.15 }}
            className="relative flex flex-col items-center text-center"
          >
            <span className="glass relative flex size-14 items-center justify-center rounded-2xl bg-background">
              <step.icon className="size-6 text-brand" />
              <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-linear-to-br from-brand to-brand-2 text-xs font-semibold text-white">
                {i + 1}
              </span>
            </span>
            <h3 className="mt-4 font-semibold">{step.title}</h3>
            <p className="mt-1 max-w-44 text-sm text-muted-foreground">{step.body}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
