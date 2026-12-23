import type { Metadata, Viewport } from "next"
import {
  Martian_Mono,
  Zalando_Sans,
  Zalando_Sans_Expanded,
} from "next/font/google"

import "./globals.css"
import { Providers } from "@/components/providers"
import { cn } from "@/lib/utils"

const ui = Zalando_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  // Next has no size data for Zalando yet, so it can't build a matched fallback
  adjustFontFallback: false,
})
const display = Zalando_Sans_Expanded({
  subsets: ["latin"],
  variable: "--font-wide",
  adjustFontFallback: false,
})
const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
})

export const metadata: Metadata = {
  title: {
    default: "rapidq: background jobs over HTTP",
    template: "%s · rapidq",
  },
  description:
    "Submit slow work over HTTP. rapidq runs it on separate workers, retries what fails and records every attempt.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06070d" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7fd" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        ui.variable,
        display.variable,
        mono.variable
      )}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
