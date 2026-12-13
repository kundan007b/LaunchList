import type { Metadata } from "next"
import Link from "next/link"
import { HomeProfileSection, WelcomeBack } from "@/components/home-client"
import { directories, totalDirectories, totalTimeSaved, averageDA, Tier } from "@/lib/directories"
import { FREE_DIRECTORY_LIMIT } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Rocket, Zap, CheckCircle, ArrowRight, Sparkles, Clock, Link2, Trophy, ListChecks, MousePointerClick } from "lucide-react"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

// Rendered on the server: the directory database is not sent to the browser for this page.
const tierCount = (tier: Tier) => directories.filter(d => d.tier === tier).length
const tierNames = (tier: Tier) => directories.filter(d => d.tier === tier).slice(0, 5)
const prefillCount = directories.filter(d => d.type === "prefill").length
const hoursSaved = Math.floor(totalTimeSaved / 60)

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-zinc-50 to-white">
        <div className="container py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <WelcomeBack />
            <Badge className="mb-4 bg-black text-white hover:bg-black/90 px-3 py-1">
              <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" /> {totalDirectories} directories • 1-Click pre-filled links
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.1]">
              Submit your startup to <span className="bg-black text-white px-3 rounded-lg">{totalDirectories} directories</span> without the copy-paste.
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Submitting to Product Hunt, BetaList, Hacker News and {totalDirectories - 3} other directories by hand takes hours of retyping the same details.
              <span className="font-semibold text-black"> LaunchList pre-fills the forms for you and tracks every listing.</span>
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="h-14 px-8 text-base bg-black text-white hover:bg-black/90" asChild>
                <a href="#profile-form"><Rocket className="mr-2 h-5 w-5" aria-hidden="true" />Start free: fill your profile</a>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-base" asChild>
                <a href="#how-it-works">How it works <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></a>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap justify-center gap-6 text-sm">
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" aria-hidden="true" />{totalDirectories} directories</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" aria-hidden="true" />~{hoursSaved} hours of typing saved</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" aria-hidden="true" />Avg DA {averageDA}</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" aria-hidden="true" />No account needed</li>
            </ul>

            {/* Real numbers from the directory database (no invented social proof) */}
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{totalDirectories}</p><p className="text-xs text-muted-foreground">Directories</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{prefillCount}</p><p className="text-xs text-muted-foreground">1-Click pre-filled</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{hoursSaved}h</p><p className="text-xs text-muted-foreground">Typing saved</p></CardContent></Card>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 border-b scroll-mt-16">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-2">How it works</h2>
          <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">Fully automated submitters break when sites change their forms or add CAPTCHAs. LaunchList keeps you in control: pre-filled links where a site supports them, ready-made copy-paste blocks where it doesn't.</p>
          <ol className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <li><Card className="border-2 h-full"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-black text-white flex items-center justify-center mb-4"><MousePointerClick className="h-6 w-6" aria-hidden="true" /></div><h3 className="font-bold text-lg">1. Fill one profile</h3><p className="text-sm text-muted-foreground mt-2">Name, URL, tagline, description, logo. Once. Saved in your browser, no account needed.</p><Badge variant="secondary" className="mt-3">About 2 minutes</Badge></CardContent></Card></li>
            <li><Card className="border-2 border-violet-200 bg-violet-50/50 h-full"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-violet-600 text-white flex items-center justify-center mb-4"><Zap className="h-6 w-6" aria-hidden="true" /></div><h3 className="font-bold text-lg">2. Open pre-filled forms</h3><p className="text-sm text-muted-foreground mt-2">1-Click links open a directory's submit form with your details already in it. For the rest, copy one block and paste.</p><Badge className="mt-3 bg-violet-600">{prefillCount} 1-Click links</Badge></CardContent></Card></li>
            <li><Card className="border-2 h-full"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-green-600 text-white flex items-center justify-center mb-4"><Trophy className="h-6 w-6" aria-hidden="true" /></div><h3 className="font-bold text-lg">3. Track every listing</h3><p className="text-sm text-muted-foreground mt-2">Mark each directory Submitted, Approved or Rejected. Progress saves automatically, and you can export a backup.</p><Badge variant="outline" className="mt-3">Never lose track</Badge></CardContent></Card></li>
          </ol>
        </div>
      </section>

      {/* Tier preview */}
      <section id="directories" className="py-16 bg-zinc-50 border-b">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold">{totalDirectories} directories, sorted by impact</h2>
            <p className="text-muted-foreground mt-2">Not all directories are equal. They are grouped by traffic and domain authority so you can start with the biggest ones.</p>

            <div className="mt-8 grid md:grid-cols-2 gap-4">
              <TierCard color="bg-amber-500" title={`Tier 1: The Giants (${tierCount("giants")} sites)`} badge="Highest DA" tier="giants" text="Product Hunt, Hacker News, BetaList, G2, Capterra and more. The biggest launch sites." />
              <TierCard color="bg-violet-500" title={`Tier 2: SaaS / AI (${tierCount("saas-ai")} sites)`} badge="High intent" tier="saas-ai" text="There's An AI For That, Futurepedia, SaaSHub, Toolify and more, visited by people looking for new tools." />
              <TierCard color="bg-emerald-500" title={`Tier 3: Dev / Indie (${tierCount("indie-dev")} sites)`} badge="Community" tier="indie-dev" text="Indie Hackers, Dev.to, Hashnode, Reddit r/SideProject and more. Good for early feedback." />
              <TierCard color="bg-slate-500" title={`Tier 4: Niche (${tierCount("niche")} sites)`} badge="Long-tail SEO" tier="niche" text="Smaller directories and aggregators. Quick to submit, useful for extra backlinks." />
            </div>

            <div className="mt-8 text-center">
              <Button asChild variant="outline"><Link href="/dashboard">Explore all {totalDirectories} directories <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section id="profile-form" className="py-16 scroll-mt-16">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold">Try it free, no account needed</h2>
              <p className="text-muted-foreground mt-2">Fill your product profile and see all {totalDirectories} directories with your links ready. The first {FREE_DIRECTORY_LIMIT} are free. Pay only when you want all of them.</p>
            </div>
            <HomeProfileSection totalDirectories={totalDirectories} />
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="py-16 bg-black text-white">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold">Skip hours of copy-paste for a one-time $69.</h2>
            <p className="mt-4 text-zinc-400">One-time payment. Lifetime access. 7-day money-back guarantee if it doesn't save you 10 hours.</p>
            <div className="mt-8 grid md:grid-cols-3 gap-6 text-left">
              <div className="bg-zinc-900 p-6 rounded-xl"><h3 className="font-bold flex items-center gap-2"><Clock className="h-5 w-5" aria-hidden="true" />Time</h3><p className="text-2xl font-bold mt-2">~{hoursSaved}h saved</p><p className="text-sm text-zinc-400">Our estimate of the typing across all {totalDirectories} forms</p></div>
              <div className="bg-zinc-900 p-6 rounded-xl"><h3 className="font-bold flex items-center gap-2"><Link2 className="h-5 w-5" aria-hidden="true" />Reach</h3><p className="text-2xl font-bold mt-2">{totalDirectories} directories</p><p className="text-sm text-zinc-400">Avg DA {averageDA}, each a chance at a backlink</p></div>
              <div className="bg-zinc-900 p-6 rounded-xl"><h3 className="font-bold flex items-center gap-2"><ListChecks className="h-5 w-5" aria-hidden="true" />Tracking</h3><p className="text-2xl font-bold mt-2">Every listing</p><p className="text-sm text-zinc-400">Submitted, Approved, Rejected</p></div>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Button size="lg" className="bg-white text-black hover:bg-zinc-100" asChild><Link href="/pricing">Get Lifetime Access $69</Link></Button>
              <Button size="lg" variant="outline" className="border-zinc-500 bg-transparent text-white hover:bg-zinc-900 hover:text-white" asChild><a href="#profile-form">Try Free First</a></Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function TierCard({ color, title, badge, tier, text }: { color: string; title: string; badge: string; tier: Tier; text: string }) {
  return (
    <Card><CardContent className="p-5">
      <div className="flex items-center gap-2 mb-2 flex-wrap"><div className={`h-3 w-3 rounded-full ${color}`} aria-hidden="true" /><h3 className="font-bold">{title}</h3><Badge variant="secondary">{badge}</Badge></div>
      <p className="text-sm text-muted-foreground">{text}</p>
      <div className="mt-3 flex gap-2 flex-wrap">{tierNames(tier).map(d => <Link key={d.id} href={`/how-to/${d.id}`}><Badge variant="outline" className="text-xs hover:bg-black hover:text-white">{d.name}</Badge></Link>)}</div>
    </CardContent></Card>
  )
}
