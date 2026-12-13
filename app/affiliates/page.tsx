import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { DollarSign, Users, Trophy } from "lucide-react"
import { getContactEmail } from "@/lib/site"
import { totalDirectories } from "@/lib/directories"

export const metadata: Metadata = {
  title: "Affiliate program: earn 30% per sale",
  description: "Recommend LaunchList to founders and earn 30% ($20.70) of every $69 sale.",
  alternates: { canonical: "/affiliates" },
}

export default function AffiliatesPage() {
  const contact = getContactEmail()
  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-10">
        <Badge className="mb-3 bg-amber-100 text-amber-900 hover:bg-amber-100">30% commission • $20.70 per sale</Badge>
        <h1 className="text-4xl font-black">Earn 30% recommending LaunchList</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">Know founders who are about to launch? Share LaunchList and earn $20.70 for every $69 lifetime sale you refer. Works well on X, in newsletters and on YouTube.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <Card><CardContent className="p-5"><DollarSign className="h-8 w-8 mb-2" aria-hidden="true" /><h2 className="font-bold">$69, paid once</h2><p className="text-sm text-muted-foreground mt-1">A one-time price is an easy yes for a founder before launch day, compared with yet another subscription.</p></CardContent></Card>
        <Card><CardContent className="p-5"><Users className="h-8 w-8 mb-2" aria-hidden="true" /><h2 className="font-bold">A clear need</h2><p className="text-sm text-muted-foreground mt-1">Every founder who launches has to get listed on directories. LaunchList covers {totalDirectories} of them.</p></CardContent></Card>
        <Card><CardContent className="p-5"><Trophy className="h-8 w-8 mb-2" aria-hidden="true" /><h2 className="font-bold">30% of every sale</h2><p className="text-sm text-muted-foreground mt-1">$20.70 for each $69 purchase made through your link.</p></CardContent></Card>
      </div>

      <Card className="mb-8"><CardHeader><CardTitle>Swipe copy</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
        <div><strong>Post:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1 whitespace-pre-wrap">Launching soon? LaunchList pre-fills your submissions to {totalDirectories} startup directories (Product Hunt, BetaList, Hacker News...) and tracks which ones you've done. $69 once: [your link]</code></div>
        <div><strong>DM:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1 whitespace-pre-wrap">Congrats on the launch! Are you submitting to startup directories? LaunchList pre-fills the forms for {totalDirectories} of them so you don't retype everything: [your link]</code></div>
        <div><strong>Email:</strong><br /><code className="bg-zinc-100 p-2 rounded block mt-1 whitespace-pre-wrap">Subject: A shortcut for submitting to startup directories{"\n"}LaunchList fills in your product details on {totalDirectories} directories and tracks your progress. One-time $69: [your link]</code></div>
      </CardContent></Card>

      <Card className="bg-black text-white"><CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="font-bold">Want to join?</h2>
          <p className="text-sm text-zinc-300">{contact ? "Send us an email with where you'd share LaunchList and we'll set up your link." : "The affiliate program opens soon. Check back here for the sign-up link."}</p>
        </div>
        {contact
          ? <Button className="bg-white text-black hover:bg-zinc-100" asChild><a href={`mailto:${contact}?subject=LaunchList%20affiliate`}>Apply by email</a></Button>
          : <Button className="bg-white text-black hover:bg-zinc-100" asChild><Link href="/pricing">See what you'd be selling</Link></Button>}
      </CardContent></Card>
    </div>
  )
}
