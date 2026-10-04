// Monaco language ids with the extension used when downloading a snippet.
export const LANGUAGES = [
  { id: "plaintext", label: "Plain text", ext: "txt" },
  { id: "python", label: "Python", ext: "py" },
  { id: "javascript", label: "JavaScript", ext: "js" },
  { id: "typescript", label: "TypeScript", ext: "ts" },
  { id: "java", label: "Java", ext: "java" },
  { id: "cpp", label: "C++", ext: "cpp" },
  { id: "c", label: "C", ext: "c" },
  { id: "csharp", label: "C#", ext: "cs" },
  { id: "go", label: "Go", ext: "go" },
  { id: "rust", label: "Rust", ext: "rs" },
  { id: "kotlin", label: "Kotlin", ext: "kt" },
  { id: "swift", label: "Swift", ext: "swift" },
  { id: "php", label: "PHP", ext: "php" },
  { id: "ruby", label: "Ruby", ext: "rb" },
  { id: "dart", label: "Dart", ext: "dart" },
  { id: "scala", label: "Scala", ext: "scala" },
  { id: "r", label: "R", ext: "r" },
  { id: "lua", label: "Lua", ext: "lua" },
  { id: "sql", label: "SQL", ext: "sql" },
  { id: "shell", label: "Shell", ext: "sh" },
  { id: "powershell", label: "PowerShell", ext: "ps1" },
  { id: "html", label: "HTML", ext: "html" },
  { id: "css", label: "CSS", ext: "css" },
  { id: "scss", label: "SCSS", ext: "scss" },
  { id: "json", label: "JSON", ext: "json" },
  { id: "yaml", label: "YAML", ext: "yaml" },
  { id: "xml", label: "XML", ext: "xml" },
  { id: "markdown", label: "Markdown", ext: "md" },
  { id: "dockerfile", label: "Dockerfile", ext: "Dockerfile" },
  { id: "graphql", label: "GraphQL", ext: "graphql" },
] as const

export type LanguageId = (typeof LANGUAGES)[number]["id"]

export const LANGUAGE_IDS = LANGUAGES.map((l) => l.id) as [LanguageId, ...LanguageId[]]

export function languageMeta(id: string) {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]
}
