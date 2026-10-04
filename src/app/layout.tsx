import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import { Providers } from "@/components/providers"
import { ShaderBackground } from "@/components/shader-background"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
})

export const metadata: Metadata = {
  title: { default: "tmpdrop — share text, code & files that self-destruct", template: "%s · tmpdrop" },
  description:
    "A temporary digital locker. Paste text or code, drop files, get a link — everything deletes itself when time runs out. No sign-up.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090f" },
    { media: "(prefers-color-scheme: light)", color: "#fbfbff" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <ShaderBackground />
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  )
}
