import type { ReactNode } from "react"
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google"

import "@/components/blog/vals-editorial.css"

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
})

const valsInter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vals-inter",
  display: "swap",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
})

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`vals-blog-root ${newsreader.variable} ${valsInter.variable} ${ibmPlexMono.variable}`}
    >
      {children}
    </div>
  )
}
