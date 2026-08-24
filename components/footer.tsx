import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t py-12 bg-zinc-50">
      <div className="container grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="font-bold mb-3">LaunchList</h4>
          <p className="text-muted-foreground">Auto-submit your startup to 100+ directories. Save 20 hours. Get 100 backlinks.</p>
          <p className="mt-4 text-xs text-muted-foreground">Built by indie hackers, for indie hackers.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Product</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link href="/dashboard" className="hover:text-black">Dashboard</Link></li>
            <li><Link href="/pricing" className="hover:text-black">Pricing $69</Link></li>
            <li><Link href="/#how-it-works" className="hover:text-black">How it works</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Tiers</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li>Tier 1: The Giants</li>
            <li>Tier 2: SaaS/AI Directories</li>
            <li>Tier 3: Dev/Indie</li>
            <li>Tier 4: Niche</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">SEO Pages</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link href="/how-to/product-hunt" className="hover:text-black">How to submit to PH</Link></li>
            <li><Link href="/how-to/betalist" className="hover:text-black">BetaList Guide</Link></li>
            <li><Link href="/how-to/hacker-news" className="hover:text-black">Hacker News Guide</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mt-8 pt-8 border-t flex justify-between text-xs text-muted-foreground">
        <span>© 2025 LaunchList. Save 20 hours. Get 100 backlinks.</span>
        <span>Made with ❤️ for launch day</span>
      </div>
    </footer>
  )
}
