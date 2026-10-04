"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function CopyButton({
  value,
  label = "Copy",
  toastMessage = "Copied to clipboard",
  ...props
}: { value: string | (() => string); label?: string; toastMessage?: string } & Omit<
  React.ComponentProps<typeof Button>,
  "value" | "onClick"
>) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      {...props}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(typeof value === "function" ? value() : value)
          setCopied(true)
          toast.success(toastMessage)
          setTimeout(() => setCopied(false), 1600)
        } catch {
          toast.error("Couldn't access the clipboard")
        }
      }}
    >
      <span className="relative size-4">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={copied ? "check" : "copy"}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            className="absolute inset-0"
          >
            {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
      {label && <span>{copied ? "Copied" : label}</span>}
    </Button>
  )
}
