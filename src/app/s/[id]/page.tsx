import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ShareGate } from "@/components/share/share-gate"
import { ShareViewer } from "@/components/share/share-viewer"
import { findShare, gateInfo, isGated, isViewable, openShare } from "@/lib/server/shares"

export const metadata: Metadata = {
  title: "Shared drop",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default async function SharePage(props: PageProps<"/s/[id]">) {
  const { id } = await props.params
  const share = await findShare(id)
  if (!share || !isViewable(share)) notFound()

  // Password-protected and view-limited drops are opened explicitly from the
  // client, so link previews and prefetches don't consume views.
  if (isGated(share)) {
    return (
      <div className="py-16 sm:py-24">
        <ShareGate gate={gateInfo(share)} />
      </div>
    )
  }

  const data = openShare(share)
  if (!data) notFound()
  return (
    <div className="py-10 sm:py-14">
      <ShareViewer share={data} />
    </div>
  )
}
