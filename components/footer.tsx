import Link from "next/link"
import { getContactEmail } from "@/lib/site"
import { totalDirectories } from "@/lib/directories"

export function Footer() {
  const contact = getContactEmail()
  return (
    <footer className="border-t py-12 bg-zinc-50">
      <div className="container grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h2 className="font-bold mb-3">LaunchList</h2>
          <p className="text-zinc-600">Submit your startup to {totalDirectories} directories with pre-filled links and copy-paste blocks.</p>
          <p className="mt-4 text-xs text-zinc-600">Built by indie hackers, for indie hackers.</p>
        </div>
        <div>
          <h2 className="font-semibold mb-3">Product</h2>
          <ul className="space-y-2 text-zinc-600">
            <li><Link href="/dashboard" className="hover:text-black hover:underline">Dashboard</Link></li>
            <li><Link href="/pricing" className="hover:text-black hover:underline">Pricing</Link></li>
            <li><Link href="/#how-it-works" className="hover:text-black hover:underline">How it works</Link></li>
            <li><Link href="/affiliates" className="hover:text-black hover:underline">Affiliates</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-semibold mb-3">Guides</h2>
          <ul className="space-y-2 text-zinc-600">
            <li><Link href="/how-to/product-hunt" className="hover:text-black hover:underline">How to submit to Product Hunt</Link></li>
            <li><Link href="/how-to/betalist" className="hover:text-black hover:underline">BetaList guide</Link></li>
            <li><Link href="/how-to/hacker-news" className="hover:text-black hover:underline">Hacker News guide</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-semibold mb-3">Help</h2>
          <ul className="space-y-2 text-zinc-600">
            {contact
              ? <li><a href={`mailto:${contact}`} className="hover:text-black hover:underline">Contact: {contact}</a></li>
              : <li>Your data stays in your browser.</li>}
            <li><Link href="/pricing#guarantee" className="hover:text-black hover:underline">Money-back guarantee</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mt-8 pt-8 border-t flex flex-col sm:flex-row gap-2 justify-between text-xs text-zinc-600">
        <span>© {new Date().getFullYear()} LaunchList</span>
        <span>Made for launch day</span>
      </div>
    </footer>
  )
}
