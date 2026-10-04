import {
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  type LucideIcon,
} from "lucide-react"
import { fileExtension } from "@/lib/config"
import { cn } from "@/lib/utils"

const CODE = new Set(["js", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "h", "go", "rs", "rb", "php", "cs", "kt", "swift", "sh", "json", "yaml", "yml", "xml", "html", "css", "sql", "md"])
const ARCHIVE = new Set(["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz"])
const SHEET = new Set(["xls", "xlsx", "csv", "ods", "numbers"])
const DOC = new Set(["pdf", "doc", "docx", "txt", "rtf", "odt", "pages", "ppt", "pptx", "key"])

function kind(name: string, mime: string): [LucideIcon, string] {
  const ext = fileExtension(name)
  if (mime.startsWith("image/")) return [FileImage, "text-pink-500 bg-pink-500/10"]
  if (mime.startsWith("video/")) return [FileVideo, "text-orange-500 bg-orange-500/10"]
  if (mime.startsWith("audio/")) return [FileAudio, "text-amber-500 bg-amber-500/10"]
  if (ARCHIVE.has(ext)) return [FileArchive, "text-yellow-500 bg-yellow-500/10"]
  if (SHEET.has(ext)) return [FileSpreadsheet, "text-emerald-500 bg-emerald-500/10"]
  if (CODE.has(ext)) return [FileCode, "text-sky-500 bg-sky-500/10"]
  if (DOC.has(ext)) return [FileText, "text-violet-500 bg-violet-500/10"]
  return [File, "text-muted-foreground bg-muted"]
}

export function FileIcon({ name, mime, className }: { name: string; mime: string; className?: string }) {
  const [Icon, tone] = kind(name, mime)
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone, className)}>
      <Icon className="size-5" />
    </span>
  )
}
