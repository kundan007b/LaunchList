import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { DollarSign, Users, Link2, Trophy } from "lucide-react"

export default function AffiliatesPage() {
  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-10">
        <Badge className="mb-3 bg-amber-100 text-amber-800">30% commission • $20.70 per sale</Badge>
        <h1 className="text-4xl font-black">Earn $276/day promoting LaunchList</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">Indie hackers love recommending tools. 4 sales/day = $276/day. No churn because lifetime deal. Perfect for Twitter, newsletters, YouTube.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <Card><CardContent className="p-5"><DollarSign className="h-8 w-8 mb-2" /><h3 className="font-bold">$69 lifetime</h3><p className="text-sm text-muted-foreground mt-1">Easier to sell than $19/mo subscription people cancel after launch. One-time = no-brainer.</p></CardContent></Card>
        <Card><CardContent className="p-5"><Users className="h-8 w-8 mb-2" /><h3 className="font-bold">High intent audience</h3><p className="text-sm text-muted-foreground mt-1">Every founder who just launched needs backlinks. Search Twitter "Just launched my SaaS" daily.</p></CardContent></Card>
        <Card><CardContent className="p-5"><Trophy className="h-8 w-8 mb-2" /><h3 className="font-bold">30% forever</h3><p className="text-sm text-muted-foreground mt-1">$20.70 per sale. Even though lifetime, we give 30%. Via Rewardful or Dub.co or simple Stripe affiliate.</p></CardContent></Card>
      </div>

      <Card className="mb-8"><CardHeader><CardTitle>Affiliate Swipe Copy</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
        <div><strong>Tweet:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1">Just launched my SaaS and saved 20 hours using LaunchList — auto-submits to 100+ directories in 1 click. Got 100 backlinks for $69 lifetime. Worth it: launchlist.com (aff link)</code></div>
        <div><strong>DM template:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1">Congrats on launching! Are you planning to submit to directories for backlinks? I use LaunchList that pre-fills 100 dirs in 1-click. Here's 50% off if helps: [aff link]</code></div>
        <div><strong>Email:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1">Subject: How I got 100 backlinks in 1 day<br />Body: I built a tool that auto-fills Product Hunt, BetaList, etc. Saves 20h. $69 lifetime. My link: [aff]</code></div>
      </CardContent></Card>

      <Card className="bg-black text-white"><CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div><h3 className="font-bold">Ready to earn?</h3><p className="text-sm text-zinc-400">Setup via Rewardful in 5 mins. Or use Dub.co for link tracking. We also accept manual affiliates — email us.</p></div>
        <Button className="bg-white text-black hover:bg-zinc-100" asChild><Link href="/pricing">Get your affiliate link</Link></Button>
      </CardContent></Card>

      <div className="mt-8 text-center text-xs text-muted-foreground">
        <p>Math: 10k followers * 1% click * 10% conversion = 10 sales = $207 commission. One viral tweet can do $1k.</p>
      </div>
    </div>
  )
}
