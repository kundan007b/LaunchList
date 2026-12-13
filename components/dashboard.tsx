"use client"
import { useEffect, useState, useMemo } from "react"
import { directories, tierInfo, Tier, totalTimeSaved } from "@/lib/directories"
import { ProductProfile, generatePrefillUrl, isPaidUser, setPaidUser, FREE_DIRECTORY_LIMIT, slugify } from "@/lib/utils"
import { startCheckout } from "@/lib/stripe"
import { DirectoryCard } from "@/components/directory-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Filter, Trophy, Rocket, CheckCircle, Clock, BarChart3, ExternalLink, Lock } from "lucide-react"
import Link from "next/link"

type Status = "todo" | "submitted" | "approved" | "rejected"

export function DashboardView({ profile }: { profile: ProductProfile }) {
  const [statuses, setStatuses] = useState<Record<string, Status>>({})
  const [search, setSearch] = useState("")
  const [tierFilter, setTierFilter] = useState<Tier | "all">("all")
  const [typeFilter, setTypeFilter] = useState<"all" | "prefill" | "copy-paste">("all")
  const [showOnlyTodo, setShowOnlyTodo] = useState(false)
  const [paid, setPaid] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [checkoutState, setCheckoutState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" })
  const [notice, setNotice] = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("launchlist_statuses")
    if (saved) {
      try { setStatuses(JSON.parse(saved)) } catch {}
    }
    setPaid(isPaidUser())
  }, [])

  const saveStatuses = (newStatuses: Record<string, Status>) => {
    setStatuses(newStatuses)
    localStorage.setItem("launchlist_statuses", JSON.stringify(newStatuses))
  }

  const handleStatusChange = (id: string, status: Status) => {
    const updated = { ...statuses, [id]: status }
    saveStatuses(updated)
  }

  const unlockLocally = () => {
    setPaid(true)
    setPaidUser(true)
    setShowPaywall(false)
  }

  const handleUnlock = async () => {
    setCheckoutState({ busy: true, error: "" })
    const result = await startCheckout()
    if (result.kind === "redirect") {
      window.location.href = result.url
      return
    }
    if (result.kind === "test-mode") {
      // No Stripe keys configured: unlock locally so the full flow can be tried.
      setCheckoutState({ busy: false, error: "" })
      unlockLocally()
      setNotice("Test mode: unlocked without payment because Stripe is not set up yet.")
      return
    }
    setCheckoutState({ busy: false, error: result.message })
  }

  const isUnlocked = (id: string) => paid || directories.findIndex(d => d.id === id) < FREE_DIRECTORY_LIMIT

  const handleBulkOpen = () => {
    const todoPrefill = filtered.filter(d => (statuses[d.id] || "todo") === "todo" && d.type === "prefill")
    if (todoPrefill.length === 0) {
      setNotice("No 1-Click links left to open with these filters.")
      return
    }
    const toOpen = todoPrefill.filter(d => isUnlocked(d.id)).slice(0, 5)
    if (toOpen.length === 0) {
      setShowPaywall(true)
      return
    }
    let blocked = 0
    toOpen.forEach(dir => {
      const params: Record<string, string> = {
        name: profile.name,
        url: profile.url,
        tagline: profile.tagline,
        description: profile.description,
        longDescription: profile.longDescription,
      }
      const url = dir.paramMapping ? generatePrefillUrl(dir.submitUrl, params, dir.paramMapping) : dir.submitUrl
      const win = window.open(url, "_blank")
      if (win) win.opener = null
      else blocked++
    })
    setNotice(blocked > 0
      ? `Your browser blocked ${blocked} of ${toOpen.length} tabs. Allow pop-ups for this site and press Bulk Open again.`
      : `Opened ${toOpen.length} tabs. Mark each one as Submitted after you send it.`)
  }

  const filtered = useMemo(() => {
    return directories.filter(d => {
      if (tierFilter !== "all" && d.tier !== tierFilter) return false
      if (typeFilter !== "all" && d.type !== typeFilter) return false
      if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.description.toLowerCase().includes(search.toLowerCase())) return false
      if (showOnlyTodo && (statuses[d.id] && statuses[d.id] !== "todo")) return false
      return true
    })
  }, [search, tierFilter, typeFilter, statuses, showOnlyTodo])

  const stats = useMemo(() => {
    const vals = Object.values(statuses)
    const submitted = vals.filter(s => s === "submitted" || s === "approved").length
    const approved = vals.filter(s => s === "approved").length
    const todo = directories.length - vals.filter(s => s !== "todo").length
    const timeSaved = directories.filter(d => statuses[d.id] === "submitted" || statuses[d.id] === "approved").reduce((acc, d) => acc + d.estimatedTimeSaved, 0)
    return { submitted, approved, todo, timeSaved, total: directories.length }
  }, [statuses])

  const progress = stats.total ? Math.round((stats.submitted / stats.total) * 100) : 0
  const freeLimit = FREE_DIRECTORY_LIMIT

  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center"><BarChart3 className="h-5 w-5" /></div><div><p className="text-2xl font-bold">{stats.total}</p><p className="text-xs text-muted-foreground">Total directories</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"><Rocket className="h-5 w-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{stats.submitted}</p><p className="text-xs text-muted-foreground">Submitted ({progress}%)</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle className="h-5 w-5 text-green-600" /></div><div><p className="text-2xl font-bold">{stats.approved}</p><p className="text-xs text-muted-foreground">Approved</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center"><Clock className="h-5 w-5 text-amber-600" /></div><div><p className="text-2xl font-bold">{stats.timeSaved}m</p><p className="text-xs text-muted-foreground">Time saved / {totalTimeSaved}m</p></div></CardContent></Card>
      </div>

      {/* Progress */}
      <div className="w-full bg-zinc-100 rounded-full h-3 overflow-hidden">
        <div className="h-full bg-black transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Paid gate banner */}
      {!paid && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Lock className="h-4 w-4" />
              <span><strong>Free plan:</strong> the first {freeLimit} directories (the Tier 1 giants) are unlocked. <strong>Unlock all {stats.total} for $69 lifetime.</strong></span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="bg-black text-white" onClick={() => setShowPaywall(true)}>Unlock all</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {notice && (
        <div role="status" className="flex justify-between items-center gap-3 rounded-md border bg-zinc-50 px-4 py-2 text-sm">
          <span>{notice}</span>
          <button className="text-xs underline" onClick={() => setNotice("")}>Dismiss</button>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search directories..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={tierFilter} onChange={e => setTierFilter(e.target.value as any)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="all">All Tiers</option>
              <option value="giants">Tier 1: Giants</option>
              <option value="saas-ai">Tier 2: SaaS/AI</option>
              <option value="indie-dev">Tier 3: Dev/Indie</option>
              <option value="niche">Tier 4: Niche</option>
            </select>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as any)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="all">All Types</option>
              <option value="prefill">✨ 1-Click Magic</option>
              <option value="copy-paste">Copy-Paste</option>
            </select>
            <Button variant={showOnlyTodo ? "default" : "outline"} size="sm" onClick={() => setShowOnlyTodo(!showOnlyTodo)} className="h-10">
              <Filter className="h-4 w-4 mr-2" />Todo only
            </Button>
            <Button variant="secondary" size="sm" onClick={handleBulkOpen} className="h-10">
              <ExternalLink className="h-4 w-4 mr-2" />Bulk Open 5
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tier groups */}
      {(["giants", "saas-ai", "indie-dev", "niche"] as Tier[]).filter(t => tierFilter === "all" || tierFilter === t).map((tier, tierIndex) => {
        const tierDirs = filtered.filter(d => d.tier === tier)
        if (tierDirs.length === 0) return null
        const info = tierInfo[tier]
        return (
          <div key={tier} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className={`h-2 w-2 rounded-full ${info.color}`} />
              <h2 className="font-bold text-lg">{info.label}</h2>
              <Badge variant="secondary">{tierDirs.length} sites</Badge>
              <span className="text-xs text-muted-foreground hidden md:block">{info.desc}</span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {tierDirs.map((dir) => {
                const isLocked = !isUnlocked(dir.id)
                return (
                  <DirectoryCard key={dir.id} directory={dir} profile={profile} status={statuses[dir.id] || "todo"} onStatusChange={handleStatusChange} isLocked={isLocked} onLockedClick={() => setShowPaywall(true)} />
                )
              })}
            </div>
          </div>
        )
      })}

      {filtered.length === 0 && (
        <Card><CardContent className="p-12 text-center text-muted-foreground space-y-3"><p>No directories match your filters.</p><Button variant="outline" size="sm" onClick={() => { setSearch(""); setTierFilter("all"); setTypeFilter("all"); setShowOnlyTodo(false) }}>Clear filters</Button></CardContent></Card>
      )}

      {/* Paywall Modal */}
      {showPaywall && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="p-6">
              <h3 className="font-bold text-xl flex items-center gap-2"><Lock className="h-5 w-5" />Unlock 100+ Directories</h3>
              <p className="text-sm text-muted-foreground mt-2">The free plan unlocks the first {freeLimit} directories. Get lifetime access to all of them for $69, paid once. Includes directories added later.</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600" />Unlimited 1-Click Magic links</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600" />Progress tracking + export</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600" />Lifetime updates (15 new dirs/mo)</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600" />7-day money-back guarantee</li>
              </ul>
              <div className="mt-6 flex gap-2">
                <Button className="flex-1 bg-black text-white" onClick={handleUnlock} disabled={checkoutState.busy}>{checkoutState.busy ? "Opening checkout..." : "Unlock for $69"}</Button>
                <Button variant="outline" onClick={() => setShowPaywall(false)}>Close</Button>
              </div>
              {checkoutState.error && <p className="text-xs text-red-600 mt-3">{checkoutState.error}</p>}
              <p className="text-xs text-center text-muted-foreground mt-3">Secure payment by Stripe. You come back here unlocked after paying.</p>
              <div className="mt-3 text-center">
                <Link href="/pricing" className="text-xs underline">View pricing page</Link> • <Link href="/affiliates" className="text-xs underline">Affiliates earn 30%</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk actions */}
      <Card className="bg-black text-white">
        <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="font-bold flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-400" />Launch Checklist</h3>
            <p className="text-sm text-zinc-400 mt-1">Complete Tier 1 first for maximum impact. Then blast Tier 2-4 for backlinks. Bulk Open opens the next 5 unlocked 1-Click links that are still Todo.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => { if(confirm("Reset all progress? Your profile stays, but every directory goes back to Todo.")) { saveStatuses({}); localStorage.removeItem("launchlist_statuses") } }}>Reset Progress</Button>
            <Button variant="outline" size="sm" className="bg-white text-black hover:bg-zinc-100" onClick={() => {
              const data = JSON.stringify({ profile, statuses }, null, 2)
              const blob = new Blob([data], { type: "application/json" })
              const url = URL.createObjectURL(blob)
              const a = document.createElement("a")
              a.href = url
              a.download = `${slugify(profile.name)}-launchlist-backup.json`
              a.click()
              setTimeout(() => URL.revokeObjectURL(url), 1000)
            }}>Export Progress</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
