"use client"
import { useCallback, useEffect, useRef, useState, useMemo } from "react"
import { directories, tierInfo, Tier, totalTimeSaved } from "@/lib/directories"
import { ProductProfile, generatePrefillUrl, isPaidUser, setPaidUser, FREE_DIRECTORY_LIMIT, slugify, PROFILE_STORAGE_KEY, STATUS_STORAGE_KEY } from "@/lib/utils"
import { parseBackup } from "@/lib/backup"
import { BACKLINK_CHECK_MAX_ITEMS } from "@/lib/backlinks"
import { Tracking, loadTracking, saveTracking, applyStatusChange, setListingUrl, applyBacklinkResult, listingsDueForCheck, attentionItems, backlinkSummary, buildBacklinkCsv, buildFollowUpIcs, requestBacklinkChecks, TRACKING_STORAGE_KEY, FOLLOW_UP_DAYS } from "@/lib/tracking"
import { startCheckout } from "@/lib/stripe"
import { DirectoryCard } from "@/components/directory-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { PaywallDialog } from "@/components/paywall-dialog"
import { Search, Filter, Trophy, Rocket, CheckCircle, Clock, BarChart3, ExternalLink, Lock, ArrowDown, Download, Upload, X, Link2, RefreshCw, CalendarPlus, AlertTriangle } from "lucide-react"

type Status = "todo" | "submitted" | "approved" | "rejected"
const HELP_HIDDEN_KEY = "launchlist_hide_help"
const allIds = new Set(directories.map(d => d.id))

// Directories a free user can open: the first FREE_DIRECTORY_LIMIT in the list. Computed once
// instead of searching the whole list for every card on every render.
const freeIds = new Set(directories.slice(0, FREE_DIRECTORY_LIMIT).map(d => d.id))
const TIERS: Tier[] = ["giants", "saas-ai", "indie-dev", "niche"]
const ATTENTION_SHOWN = 6

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

interface Props {
  profile: ProductProfile
  /** Called when a backup is imported, with the profile from the file. */
  onProfileChange?: (profile: ProductProfile) => void
}

export function DashboardView({ profile, onProfileChange }: Props) {
  const [statuses, setStatuses] = useState<Record<string, Status>>({})
  const [search, setSearch] = useState("")
  const [tierFilter, setTierFilter] = useState<Tier | "all">("all")
  const [typeFilter, setTypeFilter] = useState<"all" | "prefill" | "copy-paste">("all")
  const [showOnlyTodo, setShowOnlyTodo] = useState(false)
  const [paid, setPaid] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [checkoutState, setCheckoutState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" })
  const [notice, setNotice] = useState("")
  const [savedFlash, setSavedFlash] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [tracking, setTracking] = useState<Tracking>({})
  const [checking, setChecking] = useState<Set<string>>(() => new Set())
  const [bulkOpened, setBulkOpened] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)
  const flashTimer = useRef<ReturnType<typeof setTimeout>>()
  // Latest values for async work (backlink checks) that finishes after a render.
  const statusesRef = useRef(statuses)
  const trackingRef = useRef(tracking)
  statusesRef.current = statuses
  trackingRef.current = tracking
  const autoChecked = useRef(false)

  useEffect(() => {
    const saved = localStorage.getItem(STATUS_STORAGE_KEY)
    if (saved) {
      try { setStatuses(JSON.parse(saved)) } catch {}
    }
    setTracking(loadTracking())
    setPaid(isPaidUser())
    setShowHelp(localStorage.getItem(HELP_HIDDEN_KEY) !== "true")
    setLoaded(true)
    return () => clearTimeout(flashTimer.current)
  }, [])

  const saveStatuses = (newStatuses: Record<string, Status>) => {
    setStatuses(newStatuses)
    statusesRef.current = newStatuses
    localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(newStatuses))
  }

  const storeTracking = (next: Tracking) => {
    setTracking(next)
    trackingRef.current = next
    saveTracking(next)
  }

  /** Checks listings for a backlink and moves live ones to Approved. */
  const runChecks = useCallback(async (ids: string[], auto = false) => {
    const items = ids
      .map(id => ({ directoryId: id, listingUrl: trackingRef.current[id]?.listingUrl || "" }))
      .filter(i => i.listingUrl)
    if (items.length === 0) return
    if (!profile.url) {
      if (!auto) setNotice("Add your product URL to your profile so LaunchList knows which link to look for.")
      return
    }
    setChecking(prev => new Set([...Array.from(prev), ...items.map(i => i.directoryId)]))
    const { results, error } = await requestBacklinkChecks(profile.url, items, BACKLINK_CHECK_MAX_ITEMS)
    let nextTracking = trackingRef.current
    let nextStatuses = statusesRef.current
    const approved: string[] = []
    const lost: string[] = []
    let live = 0, dofollow = 0
    for (const [id, result] of Object.entries(results)) {
      const r = applyBacklinkResult(nextTracking, nextStatuses, id, result)
      nextTracking = r.tracking
      nextStatuses = r.statuses
      if (r.autoApproved) approved.push(id)
      if (r.lost) lost.push(id)
      if (result.status === "live") { live++; if (result.dofollow) dofollow++ }
    }
    storeTracking(nextTracking)
    if (nextStatuses !== statusesRef.current) saveStatuses(nextStatuses)
    setChecking(prev => {
      const n = new Set(prev)
      items.forEach(i => n.delete(i.directoryId))
      return n
    })
    const name = (id: string) => directories.find(d => d.id === id)?.name || id
    const parts: string[] = []
    const checkedCount = Object.keys(results).length
    if (checkedCount) parts.push(`Checked ${checkedCount} listing${checkedCount === 1 ? "" : "s"}: ${live} live, ${dofollow} dofollow.`)
    if (approved.length) parts.push(`Moved to Approved: ${approved.map(name).join(", ")}.`)
    if (lost.length) parts.push(`Link no longer found on: ${lost.map(name).join(", ")}.`)
    if (error) parts.push(error)
    // Daily background checks only speak up when something changed.
    if (!auto || approved.length || lost.length) setNotice(parts.join(" "))
  }, [profile.url])

  // Once a day, re-check every listing with an address in the background.
  useEffect(() => {
    if (!loaded || autoChecked.current) return
    autoChecked.current = true
    const due = listingsDueForCheck(trackingRef.current, statusesRef.current)
    if (due.length) runChecks(due, true)
  }, [loaded, runChecks])

  const handleListingUrlSave = useCallback((id: string, url: string) => {
    storeTracking(setListingUrl(trackingRef.current, id, url))
    if (url) runChecks([id])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runChecks])

  const handleCheckOne = useCallback((id: string) => { runChecks([id]) }, [runChecks])

  const toggleHelp = (show: boolean) => {
    setShowHelp(show)
    localStorage.setItem(HELP_HIDDEN_KEY, show ? "false" : "true")
  }

  // Stable callbacks so memoized cards only re-render when their own data changes.
  const handleStatusChange = useCallback((id: string, status: Status) => {
    setStatuses(prev => {
      const updated = { ...prev, [id]: status }
      statusesRef.current = updated
      localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
    const nextTracking = applyStatusChange(trackingRef.current, id, status)
    setTracking(nextTracking)
    trackingRef.current = nextTracking
    saveTracking(nextTracking)
    // Brief "Saved" confirmation so people know they don't need to press anything.
    setSavedFlash(true)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setSavedFlash(false), 2500)
  }, [])

  const openPaywall = useCallback(() => setShowPaywall(true), [])
  const closePaywall = useCallback(() => setShowPaywall(false), [])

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

  const isUnlocked = (id: string) => paid || freeIds.has(id)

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
      : `Opened ${toOpen.length} tabs. Send each form, then mark them Submitted in one go.`)
    setBulkOpened(blocked > 0 ? [] : toOpen.map(d => d.id))
  }

  /** After Bulk Open: mark every opened directory Submitted at once. */
  const markBulkSubmitted = () => {
    const now = new Date()
    let nextStatuses = { ...statusesRef.current }
    let nextTracking = trackingRef.current
    for (const id of bulkOpened) {
      if ((nextStatuses[id] || "todo") !== "todo") continue
      nextStatuses[id] = "submitted"
      nextTracking = applyStatusChange(nextTracking, id, "submitted", now)
    }
    saveStatuses(nextStatuses)
    storeTracking(nextTracking)
    setNotice(`Marked ${bulkOpened.length} as Submitted. LaunchList will remind you to follow up after ${FOLLOW_UP_DAYS} days.`)
    setBulkOpened([])
  }

  const dismissNotice = () => { setNotice(""); setBulkOpened([]) }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return directories.filter(d => {
      if (tierFilter !== "all" && d.tier !== tierFilter) return false
      if (typeFilter !== "all" && d.type !== typeFilter) return false
      if (q && !d.name.toLowerCase().includes(q) && !d.description.toLowerCase().includes(q)) return false
      if (showOnlyTodo && (statuses[d.id] && statuses[d.id] !== "todo")) return false
      return true
    })
  }, [search, tierFilter, typeFilter, statuses, showOnlyTodo])

  const byTier = useMemo(() => {
    const groups: Record<Tier, typeof directories> = { giants: [], "saas-ai": [], "indie-dev": [], niche: [] }
    for (const d of filtered) groups[d.tier].push(d)
    return groups
  }, [filtered])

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

  // The first directory (in priority order) the user can open and hasn't handled yet.
  const nextUp = useMemo(
    () => directories.find(d => (paid || freeIds.has(d.id)) && (statuses[d.id] || "todo") === "todo"),
    [paid, statuses]
  )

  const showDirectory = (id: string) => {
    // Make sure the card is visible, then scroll to it and move keyboard focus there.
    setSearch(""); setTierFilter("all"); setTypeFilter("all"); setShowOnlyTodo(false)
    setTimeout(() => {
      const el = document.getElementById(`dir-${id}`)
      el?.scrollIntoView({ behavior: "smooth", block: "center" })
      el?.focus({ preventScroll: true })
    }, 0)
  }

  const exportProgress = () => {
    downloadFile(`${slugify(profile.name)}-launchlist-backup.json`, JSON.stringify({ profile, statuses, tracking }, null, 2), "application/json")
  }

  const summary = useMemo(() => backlinkSummary(directories, statuses, tracking), [statuses, tracking])
  const attention = useMemo(() => attentionItems(directories, statuses, tracking), [statuses, tracking])
  const checkableIds = useMemo(
    () => Object.keys(tracking).filter(id => tracking[id]?.listingUrl && (statuses[id] || "todo") !== "rejected"),
    [tracking, statuses]
  )

  const exportReport = () => {
    downloadFile(`${slugify(profile.name)}-backlinks.csv`, buildBacklinkCsv(directories, statuses, tracking), "text/csv;charset=utf-8")
  }

  const exportReminders = () => {
    const { ics, count } = buildFollowUpIcs(directories, statuses, tracking, profile.name)
    if (count === 0) {
      setNotice("No reminders to add: nothing is waiting on a directory right now.")
      return
    }
    downloadFile(`${slugify(profile.name)}-follow-ups.ics`, ics, "text/calendar;charset=utf-8")
    setNotice(`Downloaded ${count} follow-up reminder${count === 1 ? "" : "s"}. Open the file to add them to your calendar.`)
  }

  const importProgress = async (file: File | undefined) => {
    if (importRef.current) importRef.current.value = ""
    if (!file) return
    const result = parseBackup(await file.text(), allIds)
    if ("error" in result) {
      setNotice(result.error)
      return
    }
    if (!confirm(`Replace your current profile and progress with the backup for "${result.profile.name}"?`)) return
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(result.profile))
    saveStatuses(result.statuses)
    storeTracking(result.tracking)
    onProfileChange?.(result.profile)
    const count = Object.keys(result.statuses).length
    setNotice(`Backup imported: ${result.profile.name}, ${count} director${count === 1 ? "y" : "ies"} with a status.${result.skipped ? ` ${result.skipped} unknown entr${result.skipped === 1 ? "y was" : "ies were"} skipped.` : ""}`)
  }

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
      <div className="w-full bg-zinc-100 rounded-full h-3 overflow-hidden" role="progressbar" aria-label="Directories submitted" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className="h-full bg-black transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
        {nextUp ? (
          <p><span className="text-muted-foreground">Next up:</span> <strong>{nextUp.name}</strong> <span className="text-muted-foreground">({tierInfo[nextUp.tier].label})</span>{" "}
            <button type="button" className="inline-flex items-center gap-1 underline font-medium" onClick={() => showDirectory(nextUp.id)}>Show me<ArrowDown className="h-3 w-3" aria-hidden="true" /></button>
          </p>
        ) : stats.todo === 0 ? (
          <p><strong>All done.</strong> Every directory has a status. Check back on the submitted ones and mark them Approved when they go live.</p>
        ) : (
          <p>You've handled all {freeLimit} free directories. <button type="button" className="underline font-medium" onClick={openPaywall}>Unlock the other {stats.total - freeLimit}</button></p>
        )}
        <p aria-live="polite" className="text-xs text-muted-foreground min-h-[1rem]">{savedFlash ? "✓ Saved in this browser" : "Progress saves automatically in this browser"}</p>
      </div>

      {summary.submitted > 0 && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Link2 className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-semibold">Backlinks</h2>
                <span className="text-muted-foreground">
                  {summary.live} live · {summary.dofollow} dofollow · {summary.withListingUrl} of {summary.submitted} submitted have a listing URL
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={() => runChecks(checkableIds)} disabled={checkableIds.length === 0 || checking.size > 0} title="Checks every listing page for a link to your site. LaunchList also does this by itself once a day when you open the dashboard.">
                  <RefreshCw className={`h-4 w-4 mr-1 ${checking.size ? "animate-spin" : ""}`} aria-hidden="true" />{checking.size ? "Checking..." : "Check all now"}
                </Button>
                <Button size="sm" variant="outline" onClick={exportReport}><Download className="h-4 w-4 mr-1" aria-hidden="true" />Report (CSV)</Button>
                <Button size="sm" variant="outline" onClick={exportReminders} title={`Calendar reminders to follow up ${FOLLOW_UP_DAYS} days after each submission`}><CalendarPlus className="h-4 w-4 mr-1" aria-hidden="true" />Follow-up reminders</Button>
              </div>
            </div>
            {attention.length > 0 && (
              <div>
                <p className="text-xs font-medium flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-600" aria-hidden="true" />Needs attention ({attention.length})</p>
                <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                  {attention.slice(0, ATTENTION_SHOWN).map(item => (
                    <li key={item.id} className="flex justify-between gap-3">
                      <span>{item.message}</span>
                      <button type="button" className="underline shrink-0" onClick={() => showDirectory(item.id)} aria-label={`Show ${directories.find(d => d.id === item.id)?.name}`}>Show</button>
                    </li>
                  ))}
                </ul>
                {attention.length > ATTENTION_SHOWN && <p className="text-xs text-muted-foreground mt-1">and {attention.length - ATTENTION_SHOWN} more. Download the report for the full list.</p>}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {showHelp ? (
        <Card className="border-dashed">
          <CardContent className="p-4 text-sm">
            <div className="flex justify-between items-start gap-3">
              <h2 className="font-semibold">How to use this dashboard</h2>
              <button type="button" onClick={() => toggleHelp(false)} className="text-muted-foreground hover:text-black rounded p-1 -m-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Hide the how-to guide"><X className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            <ol className="mt-2 grid md:grid-cols-3 gap-3 text-muted-foreground list-decimal list-inside">
              <li><strong className="text-black">Open a directory.</strong> <em>1-Click Submit</em> opens its form with your details filled in. <em>Open Form</em> opens a plain form: use the copy button for your details.</li>
              <li><strong className="text-black">Check and send the form</strong> on the directory's site. Some ask you to sign up or solve a CAPTCHA first.</li>
              <li><strong className="text-black">Set the card to Submitted.</strong> When your listing goes live, paste its address on the card: LaunchList checks the backlink every day and moves the card to Approved by itself. Start with Tier 1, the biggest sites.</li>
            </ol>
          </CardContent>
        </Card>
      ) : (
        <button type="button" onClick={() => toggleHelp(true)} className="text-xs underline text-muted-foreground">Show how to use this dashboard</button>
      )}

      {/* Paid gate banner */}
      {!paid && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Lock className="h-4 w-4" />
              <span><strong>Free plan:</strong> the first {freeLimit} directories (Tier 1 giants) are unlocked. <strong>Unlock all {stats.total} for $69 lifetime.</strong></span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="bg-black text-white" onClick={openPaywall}>Unlock all</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {notice && (
        <div role="status" className="flex justify-between items-center gap-3 rounded-md border bg-zinc-50 px-4 py-2 text-sm">
          <span>{notice}</span>
          <span className="flex items-center gap-3 shrink-0">
            {bulkOpened.length > 0 && <Button size="sm" className="h-7 bg-black text-white" onClick={markBulkSubmitted}>Mark these {bulkOpened.length} Submitted</Button>}
            <button type="button" className="text-xs underline" onClick={dismissNotice}>Dismiss</button>
          </span>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input type="search" aria-label="Search directories" placeholder="Search directories..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select aria-label="Filter by tier" value={tierFilter} onChange={e => setTierFilter(e.target.value as any)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="all">All Tiers</option>
              <option value="giants">Tier 1: Giants</option>
              <option value="saas-ai">Tier 2: SaaS/AI</option>
              <option value="indie-dev">Tier 3: Dev/Indie</option>
              <option value="niche">Tier 4: Niche</option>
            </select>
            <select aria-label="Filter by submission type" value={typeFilter} onChange={e => setTypeFilter(e.target.value as any)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="all">All Types</option>
              <option value="prefill">✨ 1-Click Magic</option>
              <option value="copy-paste">Copy-Paste</option>
            </select>
            <Button aria-pressed={showOnlyTodo} variant={showOnlyTodo ? "default" : "outline"} size="sm" onClick={() => setShowOnlyTodo(!showOnlyTodo)} className="h-10">
              <Filter className="h-4 w-4 mr-2" />Todo only
            </Button>
            <Button variant="secondary" size="sm" onClick={handleBulkOpen} className="h-10" title="Opens the next 5 unlocked 1-Click links that are still Todo, each in a new tab">
              <ExternalLink className="h-4 w-4 mr-2" />Bulk Open 5
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tier groups */}
      {TIERS.filter(t => tierFilter === "all" || tierFilter === t).map(tier => {
        const tierDirs = byTier[tier]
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
                  <DirectoryCard key={dir.id} directory={dir} profile={profile} status={statuses[dir.id] || "todo"} onStatusChange={handleStatusChange} isLocked={isLocked} onLockedClick={openPaywall}
                    tracking={tracking[dir.id]} onListingUrlSave={handleListingUrlSave} onCheck={handleCheckOne} checking={checking.has(dir.id)} />
                )
              })}
            </div>
          </div>
        )
      })}

      {filtered.length === 0 && (
        <Card><CardContent className="p-12 text-center text-muted-foreground space-y-3"><p>No directories match your filters.</p><Button variant="outline" size="sm" onClick={() => { setSearch(""); setTierFilter("all"); setTypeFilter("all"); setShowOnlyTodo(false) }}>Clear filters</Button></CardContent></Card>
      )}

      <PaywallDialog open={showPaywall} onClose={closePaywall} onUnlock={handleUnlock} busy={checkoutState.busy} error={checkoutState.error} total={stats.total} freeLimit={freeLimit} />

      {/* Bulk actions */}
      <Card className="bg-black text-white">
        <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="font-bold flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />Keep your progress safe</h2>
            <p className="text-sm text-zinc-300 mt-1">Progress lives in this browser. Export a backup before clearing browser data or switching computers, then use Import Backup to pick up where you left off.</p>
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            <Button variant="secondary" size="sm" onClick={() => { if(confirm("Reset all progress? Your profile stays, but every directory goes back to Todo.")) { saveStatuses({}); localStorage.removeItem(STATUS_STORAGE_KEY); storeTracking({}); localStorage.removeItem(TRACKING_STORAGE_KEY) } }}>Reset Progress</Button>
            <Button variant="outline" size="sm" className="bg-white text-black hover:bg-zinc-100" onClick={exportProgress}><Download className="h-4 w-4 mr-1" aria-hidden="true" />Export Progress</Button>
            <Button variant="outline" size="sm" className="bg-white text-black hover:bg-zinc-100" onClick={() => importRef.current?.click()}><Upload className="h-4 w-4 mr-1" aria-hidden="true" />Import Backup</Button>
            <input ref={importRef} type="file" accept="application/json,.json" className="hidden" tabIndex={-1} aria-label="Choose a LaunchList backup file" onChange={e => importProgress(e.target.files?.[0])} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
