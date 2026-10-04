"use client"

import { QRCodeSVG } from "qrcode.react"
import { QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function QrDialog({ url }: { url: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" className="rounded-xl" />}>
        <QrCode className="size-4" /> QR
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Scan to open</DialogTitle>
          <DialogDescription>Point a phone camera at the code to open this drop.</DialogDescription>
        </DialogHeader>
        <div className="mx-auto my-2 rounded-2xl bg-white p-5 shadow-inner ring-1 ring-black/5">
          <QRCodeSVG value={url} size={220} level="M" marginSize={0} fgColor="#151325" />
        </div>
        <p className="truncate text-center font-mono text-xs text-muted-foreground">{url}</p>
      </DialogContent>
    </Dialog>
  )
}
