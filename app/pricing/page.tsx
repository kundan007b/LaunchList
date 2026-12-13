import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Check, Rocket, Sparkles, X } from "lucide-react"
import { BuyButton } from "@/components/buy-button"

export default function PricingPage() {
  return (
    <div className="container py-16">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black">One Payment. Lifetime Launch.</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">Subscriptions die fast because people only launch once. We do one-time $69. You get 100+ directories forever, including new ones we add.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex justify-between"><span>Free</span><span className="text-2xl">$0</span></CardTitle>
              <p className="text-sm text-muted-foreground">Try before you buy. No credit card.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> Fill product profile</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> See all 100+ directories</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> Use the first 5 directories (Tier 1 giants)</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> Track progress in this browser</li>
                <li className="flex gap-2 text-muted-foreground"><X className="h-4 w-4" /> The other 100+ directories</li>
                <li className="flex gap-2 text-muted-foreground"><X className="h-4 w-4" /> Bulk Open beyond the free 5</li>
              </ul>
              <Button variant="outline" className="w-full" asChild><Link href="/dashboard">Start Free</Link></Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-black shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-black text-white text-xs px-3 py-1 rounded-bl-lg font-bold flex items-center gap-1"><Sparkles className="h-3 w-3" />MOST POPULAR</div>
            <CardHeader>
              <CardTitle className="flex justify-between"><span className="flex items-center gap-2"><Rocket className="h-5 w-5" />Lifetime</span><span className="text-3xl">$69</span></CardTitle>
              <p className="text-sm text-muted-foreground">One-time. Never pay again. 7-day money-back if not saving 10h.</p>
              <p className="text-xs mt-2"><span className="line-through text-muted-foreground">$199</span> <span className="font-bold text-green-600">PH50 code: $34 for 24h on Product Hunt launch!</span></p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 text-sm font-medium">
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>100+ directories</strong> - all tiers</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Unlimited 1-Click Magic</strong> prefilled links</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Copy-paste blocks</strong> perfect for each site</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Progress tracking</strong> - Submitted/Approved/Rejected</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Export + backup</strong> JSON</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Lifetime updates</strong> - we add 15 new dirs/month</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>SEO guides</strong> - how to submit to each directory</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-green-600" /> <strong>Priority support</strong> + community</li>
              </ul>
              <BuyButton className="w-full bg-black text-white hover:bg-black/90 h-12 text-base" />
              <p className="text-xs text-center text-muted-foreground">Stripe secure payment. 7-day money-back guarantee. No subscription.</p>
              <div className="pt-2 text-xs bg-amber-50 border border-amber-200 p-3 rounded">
                <strong>Guarantee:</strong> If it doesn't save you at least 10 hours, email us within 7 days for a refund.
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
