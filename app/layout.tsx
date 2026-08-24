import type { Metadata } from "next"
import "./globals.css"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  title: "LaunchList - Auto-Submit Your Startup to 100+ Directories",
  description: "Save 20 hours. Get 100 backlinks and 5000 visitors in one click. Smart submission engine with 1-click prefilled links to Product Hunt, BetaList, Hacker News and 97 more.",
  keywords: ["startup directories", "product hunt", "betalist", "launch", "backlinks", "indie hackers", "saas launch"],
  openGraph: {
    title: "LaunchList - Get 100 Backlinks in One Click",
    description: "The tool that auto-fills and submits your startup to 100+ directories. Save 20 hours.",
    type: "website",
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
