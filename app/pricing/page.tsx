import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Check, Rocket, X } from "lucide-react"
import { BuyButton } from "@/components/buy-button"
import { totalDirectories } from "@/lib/directories"
import { FREE_DIRECTORY_LIMIT } from "@/lib/utils"
import { getContactEmail } from "@/lib/site"

export const metadata: Metadata = {
  title: "Pricing: $69 once, lifetime access",
  description: `Use the first ${FREE_DIRECTORY_LIMIT} directories free. Unlock all ${totalDirectories} startup directories with pre-filled links and progress tracking for a one-time $69.`,
  alternates: { canonical: "/pricing" },
}

export default function PricingPage() {
  const contact = getContactEmail()
  return (
    <div className="container py-16">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black">One payment. Lifetime launch.</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">You usually launch once, so there is no subscription. Pay $69 once and get all {totalDirectories} directories, including the ones we add later.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex justify-between"><span>Free</span><span className="text-2xl">$0</span></CardTitle>
              <p className="text-sm text-muted-foreground">Try before you buy. No credit card, no account.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /> Fill your product profile</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /> See all {totalDirectories} directories</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /> Use the first {FREE_DIRECTORY_LIMIT} directories (Tier 1 giants)</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /> Track progress in this browser</li>
                <li className="flex gap-2 text-muted-foreground"><X className="h-4 w-4 shrink-0" aria-hidden="true" /><span><span className="sr-only">Not included: </span>The other {totalDirectories - FREE_DIRECTORY_LIMIT} directories</span></li>
                <li className="flex gap-2 text-muted-foreground"><X className="h-4 w-4 shrink-0" aria-hidden="true" /><span><span className="sr-only">Not included: </span>Bulk Open beyond the free {FREE_DIRECTORY_LIMIT}</span></li>
              </ul>
              <Button variant="outline" className="w-full" asChild><Link href="/dashboard">Start Free</Link></Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-black shadow-xl relative overflow-hidden">
            <CardHeader>
              <CardTitle className="flex justify-between"><span className="flex items-center gap-2"><Rocket className="h-5 w-5" aria-hidden="true" />Lifetime</span><span className="text-3xl">$69</span></CardTitle>
              <p className="text-sm text-muted-foreground">One-time payment. Never pay again.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 text-sm font-medium">
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>All {totalDirectories} directories</strong> in every tier</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Unlimited 1-Click</strong> pre-filled links</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Copy-paste blocks</strong> for every other site</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Bulk Open</strong> 5 forms at a time</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Progress tracking</strong>: Submitted, Approved, Rejected</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Export and import</strong> a backup of your progress</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /><span><strong>Lifetime updates</strong>: directories we add later are included</span></li>
              </ul>
              <BuyButton className="w-full bg-black text-white hover:bg-black/90 h-12 text-base" />
              <p className="text-xs text-center text-muted-foreground">Secure payment by Stripe. No subscription. Unlocks the dashboard in the browser you pay from.</p>
              <div id="guarantee" className="pt-2 text-xs bg-amber-50 border border-amber-200 p-3 rounded scroll-mt-20">
                <strong>7-day money-back guarantee:</strong> if it doesn't save you at least 10 hours, email us within 7 days of buying for a refund{contact ? <>: <a className="underline" href={`mailto:${contact}`}>{contact}</a></> : ""}.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
