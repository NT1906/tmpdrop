"use client"

import { motion } from "motion/react"
import { ShieldCheck, Timer, UserX } from "lucide-react"

const WORDS = ["Paste.", "Drop.", "Share."]

export function Hero() {
  return (
    <section className="mx-auto max-w-3xl pt-14 pb-10 text-center sm:pt-20">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass mx-auto inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        No sign-up · Self-destructing links
      </motion.div>

      <h1 className="mt-6 text-5xl leading-[1.05] font-semibold tracking-tighter sm:text-7xl">
        <span className="sr-only">Paste. Drop. Share. Then it vanishes.</span>
        <span aria-hidden className="block">
          {WORDS.map((word, i) => (
            <motion.span
              key={word}
              className="inline-block pr-[0.25em]"
              initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.1 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          ))}
        </span>
        <motion.span
          aria-hidden
          className="block font-serif text-[1.08em] font-normal tracking-tight italic"
          initial={{ opacity: 0, filter: "blur(16px)", letterSpacing: "0.1em" }}
          animate={{ opacity: 1, filter: "blur(0px)", letterSpacing: "-0.01em" }}
          transition={{ delay: 0.55, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="text-gradient pr-2">Then it vanishes.</span>
        </motion.span>
      </h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75 }}
        className="mx-auto mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg"
      >
        A temporary digital locker for text, code and files. Get a link in one click — it deletes itself when time
        runs out.
      </motion.p>

      <motion.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
      >
        <li className="flex items-center gap-1.5">
          <Timer className="size-4 text-brand" /> Auto-delete
        </li>
        <li className="flex items-center gap-1.5">
          <UserX className="size-4 text-brand-3" /> No account
        </li>
        <li className="flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-brand-2" /> Password &amp; burn-after-read
        </li>
      </motion.ul>
    </section>
  )
}
