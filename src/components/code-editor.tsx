"use client"

import dynamic from "next/dynamic"
import type { Monaco, OnMount } from "@monaco-editor/react"
import { useState } from "react"
import { useTheme } from "next-themes"
import { Loader2 } from "lucide-react"

const Editor = dynamic(() => import("@monaco-editor/react").then((m) => m.Editor), {
  ssr: false,
  loading: () => <EditorLoading />,
})

function EditorLoading() {
  return (
    <div className="flex h-full min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" /> Loading editor…
    </div>
  )
}

// Transparent backgrounds let the glass panel show through.
function defineThemes(monaco: Monaco) {
  monaco.editor.defineTheme("tmpdrop-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "7c7f9e", fontStyle: "italic" },
      { token: "keyword", foreground: "c4a7ff" },
      { token: "string", foreground: "7ee0c3" },
      { token: "number", foreground: "f7a8d0" },
      { token: "type", foreground: "7dd3fc" },
    ],
    colors: {
      "editor.background": "#00000000",
      "editor.lineHighlightBackground": "#ffffff08",
      "editorLineNumber.foreground": "#ffffff30",
      "editorLineNumber.activeForeground": "#c4a7ff",
      "editor.selectionBackground": "#8b5cf640",
      "editorCursor.foreground": "#c4a7ff",
      "editorGutter.background": "#00000000",
      "scrollbarSlider.background": "#ffffff14",
      "scrollbarSlider.hoverBackground": "#ffffff24",
    },
  })
  monaco.editor.defineTheme("tmpdrop-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8a8aa3", fontStyle: "italic" },
      { token: "keyword", foreground: "6d28d9" },
      { token: "string", foreground: "0f766e" },
      { token: "number", foreground: "be185d" },
      { token: "type", foreground: "0369a1" },
    ],
    colors: {
      "editor.background": "#00000000",
      "editor.lineHighlightBackground": "#6d28d908",
      "editorLineNumber.foreground": "#00000030",
      "editorLineNumber.activeForeground": "#6d28d9",
      "editor.selectionBackground": "#8b5cf630",
      "editorGutter.background": "#00000000",
    },
  })
}

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  height = "100%",
  wordWrap = false,
  onSubmit,
}: {
  value: string
  onChange?: (value: string) => void
  language: string
  readOnly?: boolean
  height?: number | string
  wordWrap?: boolean
  onSubmit?: () => void
}) {
  const { resolvedTheme } = useTheme()
  // Monaco measures glyphs on a canvas, which can't resolve CSS variables.
  // Only used by the client-only editor, so the SSR value never renders.
  const [fontFamily] = useState(() =>
    typeof document === "undefined"
      ? "monospace"
      : `${getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "ui-monospace"}, monospace`,
  )

  const handleMount: OnMount = (editor, monaco) => {
    if (onSubmit) editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onSubmit)
    if (!readOnly) editor.focus()
  }

  return (
    <Editor
      height={height}
      language={language}
      value={value}
      onChange={(v) => onChange?.(v ?? "")}
      beforeMount={defineThemes}
      onMount={handleMount}
      theme={resolvedTheme === "light" ? "tmpdrop-light" : "tmpdrop-dark"}
      loading={<EditorLoading />}
      options={{
        readOnly,
        domReadOnly: readOnly,
        fontSize: 13.5,
        fontFamily,
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorSmoothCaretAnimation: "on",
        cursorBlinking: "smooth",
        padding: { top: 16, bottom: 16 },
        renderLineHighlight: readOnly ? "none" : "line",
        wordWrap: wordWrap ? "on" : "off",
        automaticLayout: true,
        tabSize: 2,
        bracketPairColorization: { enabled: true },
        guides: { indentation: false },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8, alwaysConsumeMouseWheel: false },
      }}
    />
  )
}
