import { LIMITS, MB } from "@/lib/config"
import { SectionHeading } from "./features"

const ROWS = [
  { label: "Per file", value: `${LIMITS.maxFileBytes / MB} MB` },
  { label: "Per drop", value: `${LIMITS.maxShareBytes / MB} MB` },
  { label: "Text", value: `${LIMITS.maxTextBytes / MB} MB` },
  { label: "Longest life", value: "7 days" },
  { label: "Rate limit", value: `${LIMITS.sharesPerMinutePerIp}/min` },
]

export function Limits() {
  return (
    <section id="limits" className="mt-28 scroll-mt-24" aria-labelledby="limits-heading">
      <SectionHeading id="limits-heading" eyebrow="Fair use" title="Temporary by design" />
      <p className="mx-auto mt-3 max-w-xl text-center text-pretty text-muted-foreground">
        tmpdrop is for handing things off, not storing them. Limits keep it fast and abuse-free. Executables
        (.exe, .msi, .bat, .apk…) are rejected, even when renamed.
      </p>
      <dl className="glass mx-auto mt-10 grid max-w-3xl grid-cols-2 divide-border overflow-hidden rounded-2xl sm:grid-cols-5 sm:divide-x">
        {ROWS.map((row) => (
          <div key={row.label} className="p-5 text-center">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">{row.label}</dt>
            <dd className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
