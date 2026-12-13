import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getSiteUrl } from "@/lib/site"
import { totalDirectories } from "@/lib/directories"

const siteUrl = getSiteUrl()
const description = `Submit your startup to ${totalDirectories} directories like Product Hunt, BetaList and Hacker News. Fill one profile, get pre-filled submission links and copy-paste blocks, and track every listing.`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `LaunchList - Submit Your Startup to ${totalDirectories} Directories`,
    template: "%s | LaunchList",
  },
  description,
  applicationName: "LaunchList",
  keywords: ["startup directories", "product hunt", "betalist", "launch", "backlinks", "indie hackers", "saas launch", "submit startup"],
  // The social card image comes from app/opengraph-image.tsx.
  openGraph: {
    title: "LaunchList - Submit your startup to 100+ directories",
    description: "Pre-filled submission links and copy-paste blocks for 100+ startup directories, with progress tracking.",
    type: "website",
    siteName: "LaunchList",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "LaunchList - Submit your startup to 100+ directories",
    description: "Pre-filled submission links and copy-paste blocks for 100+ startup directories. $69 once.",
  },
  robots: { index: true, follow: true },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:bg-black focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <Header />
        <main id="main" className="min-h-screen">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "LaunchList",
            "url": siteUrl,
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "Web",
            "offers": { "@type": "Offer", "price": "69", "priceCurrency": "USD" },
            "description": description,
          })
        }} />
      </body>
    </html>
  )
}
