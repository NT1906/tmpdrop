"use client"

import { useState } from "react"
import { Download, FileCode2, FileText, TextWrap, SquareTerminal } from "lucide-react"
import { CodeEditor } from "@/components/code-editor"
import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { languageMeta } from "@/lib/languages"
import type { ShareDTO } from "@/lib/types"
import { cn } from "@/lib/utils"

function downloadText(content: string, filename: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ContentPanel({ share }: { share: ShareDTO & { content: string } }) {
  const [wrap, setWrap] = useState(true)
  const isCode = share.mode === "code"
  const lang = languageMeta(share.language)
  const lines = share.content.split("\n").length
  const editorHeight = Math.min(Math.max(lines * 20 + 32, 140), 640)
  const canRaw = !share.hasPassword && !share.maxViews
  const filename = `${(share.title || share.id).replace(/[^\w.-]+/g, "-")}.${isCode ? lang.ext : "txt"}`

  return (
    <section className="glass overflow-hidden rounded-2xl" aria-label="Shared content">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 sm:px-4">
        <span className="flex items-center gap-2 text-sm font-medium">
          {isCode ? <FileCode2 className="size-4 text-brand" /> : <FileText className="size-4 text-brand" />}
          {isCode ? lang.label : "Text"}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {lines} line{lines !== 1 && "s"} · {share.content.length.toLocaleString()} chars
        </span>
        <div className="ml-auto flex items-center gap-1">
          {!isCode && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle word wrap"
                    aria-pressed={wrap}
                    onClick={() => setWrap((w) => !w)}
                    className={cn(wrap && "text-brand")}
                  />
                }
              >
                <TextWrap className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Word wrap</TooltipContent>
            </Tooltip>
          )}
          {canRaw && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <a
                    href={`/api/shares/${share.id}/raw`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open raw"
                    className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  />
                }
              >
                <SquareTerminal className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Raw (curl-friendly)</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Download as file"
                  onClick={() => downloadText(share.content, filename)}
                />
              }
            >
              <Download className="size-4" />
            </TooltipTrigger>
            <TooltipContent>Download {filename}</TooltipContent>
          </Tooltip>
          <CopyButton value={share.content} variant="secondary" size="sm" className="ml-1 rounded-lg" />
        </div>
      </div>

      {isCode ? (
        <div style={{ height: editorHeight }}>
          <CodeEditor value={share.content} language={share.language} readOnly />
        </div>
      ) : (
        <pre
          className={cn(
            "max-h-[70vh] overflow-auto p-5 font-sans text-[15px] leading-relaxed",
            wrap ? "break-words whitespace-pre-wrap" : "whitespace-pre",
          )}
        >
          {share.content}
        </pre>
      )}
    </section>
  )
}
