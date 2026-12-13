"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProfileForm } from "@/components/profile-form"
import { ProductProfile, withProfileDefaults } from "@/lib/utils"
import { directories, totalDirectories, totalTimeSaved, averageDA } from "@/lib/directories"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Rocket, Zap, CheckCircle, ArrowRight, Sparkles, Clock, Link2, Trophy, Users, BarChart3, MousePointerClick } from "lucide-react"

export default function Home() {
  const [profile, setProfile] = useState<ProductProfile | null>(null)
  const [showForm, setShowForm] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const saved = localStorage.getItem("launchlist_profile")
    if (saved) {
      try { setProfile(withProfileDefaults(JSON.parse(saved))) } catch {}
    }
  }, [])

  const scrollToForm = () => {
    setShowForm(true)
    setTimeout(() => document.getElementById("profile-form")?.scrollIntoView({ behavior: "smooth" }), 100)
  }

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-zinc-50 to-white">
        <div className="container py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-4 bg-black text-white hover:bg-black/90 px-3 py-1">
              <Sparkles className="h-3 w-3 mr-1" /> NEW: 100+ directories • 1-Click Magic
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.1]">
              Get <span className="bg-black text-white px-3 rounded-lg">100 backlinks</span> and 5,000 visitors in one click.
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Manually submitting to Product Hunt, BetaList, Hacker News and 97 other directories takes 20+ boring hours. 
              <span className="font-semibold text-black"> LaunchList auto-fills them all.</span>
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="h-14 px-8 text-base bg-black text-white hover:bg-black/90" onClick={scrollToForm}>
                <Rocket className="mr-2 h-5 w-5" />Generate 100+ Links Free
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-base" asChild>
                <Link href="/dashboard">View Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm">
              <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" />{totalDirectories}+ directories</span>
              <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" />{Math.floor(totalTimeSaved/60)}+ hours saved</span>
              <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" />Avg DA {averageDA}</span>
              <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600" />$69 lifetime</span>
            </div>

            {/* Real numbers from the directory database (no invented social proof) */}
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{totalDirectories}</p><p className="text-xs text-muted-foreground">Directories</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{directories.filter(d => d.type === "prefill").length}</p><p className="text-xs text-muted-foreground">1-Click pre-filled</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{Math.floor(totalTimeSaved / 60)}h</p><p className="text-xs text-muted-foreground">Typing saved</p></CardContent></Card>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 border-b">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-2">The Smart Submission Engine</h2>
          <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">Fully automated submitters break. CAPTCHAs change. We built something smarter: pre-filled links + perfect copy-paste blocks.</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="border-2"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-black text-white flex items-center justify-center mb-4"><MousePointerClick className="h-6 w-6" /></div><h3 className="font-bold text-lg">1. Fill One Profile</h3><p className="text-sm text-muted-foreground mt-2">Name, URL, tagline, description, logo. Once. Saved in your browser.</p><Badge variant="secondary" className="mt-3">2 minutes</Badge></CardContent></Card>
            <Card className="border-2 border-violet-200 bg-violet-50/50"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-violet-600 text-white flex items-center justify-center mb-4"><Zap className="h-6 w-6" /></div><h3 className="font-bold text-lg">2. 1-Click Magic Links</h3><p className="text-sm text-muted-foreground mt-2">We generate URLs like directory.com/submit?name=...&url=...&desc=... Form opens already filled!</p><Badge className="mt-3 bg-violet-600">Saves 15h</Badge></CardContent></Card>
            <Card className="border-2"><CardContent className="p-6"><div className="h-12 w-12 rounded-lg bg-green-600 text-white flex items-center justify-center mb-4"><Trophy className="h-6 w-6" /></div><h3 className="font-bold text-lg">3. Track & Win</h3><p className="text-sm text-muted-foreground mt-2">Mark as Submitted / Approved / Rejected. Export progress. Watch backlinks grow.</p><Badge variant="outline" className="mt-3">Get traffic</Badge></CardContent></Card>
          </div>
        </div>
      </section>

      {/* Tier preview */}
      <section id="directories" className="py-16 bg-zinc-50 border-b">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold">100+ Directories, Organized by ROI</h2>
            <p className="text-muted-foreground mt-2">Not all directories are equal. We categorized by traffic + DA so you hit giants first.</p>
            
            <div className="mt-8 grid md:grid-cols-2 gap-4">
              <Card><CardContent className="p-5"><div className="flex items-center gap-2 mb-2"><div className="h-3 w-3 rounded-full bg-amber-500" /><h3 className="font-bold">Tier 1: The Giants (8 sites)</h3><Badge>DA 70-95</Badge></div><p className="text-sm text-muted-foreground">Product Hunt, Hacker News, BetaList, G2, Capterra... 5M+ visitors/mo each. Must-submit.</p><div className="mt-3 flex gap-2 flex-wrap">{directories.filter(d=>d.tier==="giants").slice(0,5).map(d=><Badge key={d.id} variant="outline" className="text-xs">{d.name}</Badge>)}</div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-2 mb-2"><div className="h-3 w-3 rounded-full bg-violet-500" /><h3 className="font-bold">Tier 2: SaaS / AI (17 sites)</h3><Badge variant="secondary">High Intent</Badge></div><p className="text-sm text-muted-foreground">There's An AI For That, Futurepedia, SaaSHub, Toolify... 10M AI tool hunters.</p><div className="mt-3 flex gap-2 flex-wrap">{directories.filter(d=>d.tier==="saas-ai").slice(0,5).map(d=><Badge key={d.id} variant="outline" className="text-xs">{d.name}</Badge>)}</div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-2 mb-2"><div className="h-3 w-3 rounded-full bg-emerald-500" /><h3 className="font-bold">Tier 3: Dev / Indie (17 sites)</h3><Badge variant="outline">Community</Badge></div><p className="text-sm text-muted-foreground">Indie Hackers, Dev.to, Hashnode, Reddit r/SideProject... Fast approval, feedback.</p><div className="mt-3 flex gap-2 flex-wrap">{directories.filter(d=>d.tier==="indie-dev").slice(0,5).map(d=><Badge key={d.id} variant="outline" className="text-xs">{d.name}</Badge>)}</div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-2 mb-2"><div className="h-3 w-3 rounded-full bg-slate-500" /><h3 className="font-bold">Tier 4: Niche (60+ sites)</h3><Badge>SEO</Badge></div><p className="text-sm text-muted-foreground">Stack easy backlinks. Long-tail SEO. 50+ sites with DA 24-68 that approve in 24h.</p><div className="mt-3 text-xs text-muted-foreground">+ StartupStash, AlternativeTo, StackShare, Crunchbase...</div></CardContent></Card>
            </div>

            <div className="mt-8 text-center">
              <Button asChild variant="outline"><Link href="/dashboard">Explore all {totalDirectories} directories <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section id="profile-form" className="py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold">Try It Free - No Account Needed</h2>
              <p className="text-muted-foreground mt-2">Fill your product profile and instantly see all 100+ prefilled links. The first 5 directories are free. Pay only when you want all of them.</p>
            </div>
            <ProfileForm onSubmit={(p) => { setProfile(p); router.push("/dashboard") }} initial={profile} />
            {profile && (
              <div className="mt-6 text-center">
                <Button asChild size="lg" className="bg-black text-white hover:bg-black/90"><Link href="/dashboard"><Rocket className="mr-2 h-5 w-5" />Go to Dashboard ({totalDirectories} links ready)</Link></Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="py-16 bg-black text-white">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold">Save 20 hours. Get your first 1,000 users for $69.</h2>
            <p className="mt-4 text-zinc-400">One-time payment. Lifetime access. 7-day money-back guarantee if it doesn't save you 10 hours.</p>
            <div className="mt-8 grid md:grid-cols-3 gap-6 text-left">
              <div className="bg-zinc-900 p-6 rounded-xl"><h4 className="font-bold flex items-center gap-2"><Clock className="h-5 w-5" />Time</h4><p className="text-2xl font-bold mt-2">20h → 20min</p><p className="text-sm text-zinc-400">No more copy-paste hell</p></div>
              <div className="bg-zinc-900 p-6 rounded-xl"><h4 className="font-bold flex items-center gap-2"><Link2 className="h-5 w-5" />Backlinks</h4><p className="text-2xl font-bold mt-2">100+ backlinks</p><p className="text-sm text-zinc-400">Avg DA {averageDA}, SEO boost</p></div>
              <div className="bg-zinc-900 p-6 rounded-xl"><h4 className="font-bold flex items-center gap-2"><Users className="h-5 w-5" />Traffic</h4><p className="text-2xl font-bold mt-2">~5,000 visitors</p><p className="text-sm text-zinc-400">From launch directories</p></div>
            </div>
            <div className="mt-8 flex justify-center gap-3">
              <Button size="lg" className="bg-white text-black hover:bg-zinc-100" asChild><Link href="/pricing">Get Lifetime Access $69</Link></Button>
              <Button size="lg" variant="outline" className="border-zinc-700 text-white hover:bg-zinc-900" onClick={scrollToForm}>Try Free First</Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
