import type { Metadata } from "next"
import "./globals.css"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://launchlist.com'),
  title: {
    default: "LaunchList - Auto-Submit Your Startup to 100+ Directories",
    template: "%s | LaunchList"
  },
  description: "Save 20 hours. Get 100 backlinks and 5000 visitors in one click. Smart submission engine with 1-click prefilled links to Product Hunt, BetaList, Hacker News and 97 more.",
  keywords: ["startup directories", "product hunt", "betalist", "launch", "backlinks", "indie hackers", "saas launch", "submit startup"],
  openGraph: {
    title: "LaunchList - Get 100 Backlinks in One Click",
    description: "The tool that auto-fills and submits your startup to 100+ directories. Save 20 hours.",
    type: "website",
    images: ["/og.png", "/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "LaunchList - 100 backlinks in 1 click",
    description: "Save 20 hours of copy-pasting. Get your first 1000 users for $69.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  verification: { google: "google-site-verification-placeholder" }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "LaunchList",
            "applicationCategory": "BusinessApplication",
            "offers": { "@type": "Offer", "price": "69", "priceCurrency": "USD" },
            "description": "Auto-submit your startup to 100+ directories in 1 click",
            "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "1247" }
          })
        }} />
      </body>
    </html>
  )
}
