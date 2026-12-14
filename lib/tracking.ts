// What LaunchList remembers about each submission beyond its status: when it was submitted and
// approved, where the listing lives, and the last backlink check. Stored in the browser next to
// the statuses, and included in Export Progress backups.

import type { BacklinkResult } from "./backlinks"
import type { DirectoryStatus } from "./backup"

export interface TrackingEntry {
  /** ISO time the card was first set to Submitted (or Approved, if it skipped Submitted). */
  submittedAt?: string
  /** ISO time the card was set to Approved, by hand or by a backlink check. */
  approvedAt?: string
  /** The public listing page on the directory's site. */
  listingUrl?: string
  /** The latest backlink check. */
  backlink?: BacklinkResult
  /** ISO time a check last found the link live. Used to spot links that disappear. */
  lastLiveAt?: string
}

export type Tracking = Record<string, TrackingEntry>
export type Statuses = Record<string, DirectoryStatus>

export const TRACKING_STORAGE_KEY = "launchlist_tracking"
/** Days after submitting before LaunchList suggests a follow-up. */
export const FOLLOW_UP_DAYS = 14
/** Days after submitting before LaunchList asks for the listing address. */
export const ASK_LISTING_URL_DAYS = 3
/** Listings are re-checked automatically when the last check is older than this. */
export const RECHECK_AFTER_MS = 24 * 60 * 60 * 1000

const DAY = 24 * 60 * 60 * 1000

export function loadTracking(): Tracking {
  if (typeof window === "undefined") return {}
  try {
    const parsed = JSON.parse(localStorage.getItem(TRACKING_STORAGE_KEY) || "{}")
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function saveTracking(tracking: Tracking) {
  if (typeof window === "undefined") return
  localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(tracking))
}

/** Records submit / approve times when a status changes. */
export function applyStatusChange(tracking: Tracking, id: string, status: DirectoryStatus, now: Date = new Date()): Tracking {
  const entry = { ...(tracking[id] || {}) }
  const iso = now.toISOString()
  if ((status === "submitted" || status === "approved") && !entry.submittedAt) entry.submittedAt = iso
  if (status === "approved" && !entry.approvedAt) entry.approvedAt = iso
  if (status === "todo") {
    delete entry.submittedAt
    delete entry.approvedAt
  }
  if (status === "submitted") delete entry.approvedAt
  return { ...tracking, [id]: entry }
}

export function setListingUrl(tracking: Tracking, id: string, listingUrl: string): Tracking {
  const entry = { ...(tracking[id] || {}) }
  const changed = (entry.listingUrl || "") !== listingUrl
  if (listingUrl) entry.listingUrl = listingUrl
  else delete entry.listingUrl
  // A new address means the old check no longer applies.
  if (changed) {
    delete entry.backlink
    delete entry.lastLiveAt
  }
  return { ...tracking, [id]: entry }
}

/**
 * Stores a backlink check. When the link is live and the card is still Todo or Submitted, the
 * card moves to Approved by itself: that is the step people forget most.
 */
export function applyBacklinkResult(
  tracking: Tracking,
  statuses: Statuses,
  id: string,
  result: BacklinkResult,
  now: Date = new Date()
): { tracking: Tracking; statuses: Statuses; autoApproved: boolean; lost: boolean } {
  const prev = tracking[id] || {}
  const entry: TrackingEntry = { ...prev, backlink: result }
  let nextStatuses = statuses
  let autoApproved = false
  const wasLive = prev.backlink?.status === "live"
  if (result.status === "live") {
    entry.lastLiveAt = result.checkedAt
    const current = statuses[id] || "todo"
    if (current === "todo" || current === "submitted") {
      nextStatuses = { ...statuses, [id]: "approved" }
      autoApproved = true
      entry.submittedAt = entry.submittedAt || now.toISOString()
      entry.approvedAt = now.toISOString()
    }
  }
  const lost = wasLive && result.status === "missing"
  return { tracking: { ...tracking, [id]: entry }, statuses: nextStatuses, autoApproved, lost }
}

/** Listings that have an address and no check in the last RECHECK_AFTER_MS. */
export function listingsDueForCheck(tracking: Tracking, statuses: Statuses, now: Date = new Date(), maxAgeMs = RECHECK_AFTER_MS): string[] {
  return Object.entries(tracking)
    .filter(([id, e]) => {
      if (!e.listingUrl) return false
      const status = statuses[id] || "todo"
      if (status === "rejected") return false
      if (!e.backlink) return true
      const age = now.getTime() - new Date(e.backlink.checkedAt).getTime()
      return !(age >= 0 && age < maxAgeMs)
    })
    .map(([id]) => id)
}

export type AttentionKind = "link-lost" | "follow-up" | "add-listing-url" | "check-by-hand" | "nofollow"

export interface AttentionItem {
  id: string
  kind: AttentionKind
  message: string
}

const KIND_ORDER: AttentionKind[] = ["link-lost", "follow-up", "add-listing-url", "check-by-hand", "nofollow"]

interface DirLike { id: string; name: string; requiresApproval?: boolean }

/**
 * Everything that needs the user, most urgent first: links that disappeared, submissions with
 * no live listing after FOLLOW_UP_DAYS, listings without an address, pages the checker couldn't
 * read, and live links that pass no SEO value.
 */
export function attentionItems(dirs: DirLike[], statuses: Statuses, tracking: Tracking, now: Date = new Date()): AttentionItem[] {
  const items: AttentionItem[] = []
  for (const d of dirs) {
    const status = statuses[d.id] || "todo"
    if (status === "todo" || status === "rejected") continue
    const e = tracking[d.id] || {}
    const b = e.backlink
    const days = e.submittedAt ? Math.floor((now.getTime() - new Date(e.submittedAt).getTime()) / DAY) : 0
    if (b?.status === "missing" && e.lastLiveAt) {
      items.push({ id: d.id, kind: "link-lost", message: `${d.name}: your link was live, but the last check didn't find it. Ask them to restore it.` })
      continue
    }
    if (b?.status === "unreachable") {
      items.push({ id: d.id, kind: "check-by-hand", message: `${d.name}: ${b.message}` })
      continue
    }
    if (status === "submitted" && b?.status !== "live" && days >= FOLLOW_UP_DAYS) {
      items.push({ id: d.id, kind: "follow-up", message: `${d.name}: submitted ${days} days ago and not live yet. Send a short follow-up or mark it Rejected.` })
      continue
    }
    if (!e.listingUrl && days >= ASK_LISTING_URL_DAYS) {
      items.push({ id: d.id, kind: "add-listing-url", message: `${d.name}: paste your listing's address so LaunchList can check the backlink.` })
      continue
    }
    if (b?.status === "live" && !b.dofollow) {
      items.push({ id: d.id, kind: "nofollow", message: `${d.name}: ${b.message}` })
    }
  }
  return items.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
}

export interface BacklinkSummary {
  submitted: number
  withListingUrl: number
  live: number
  dofollow: number
  needsAttention: number
}

export function backlinkSummary(dirs: DirLike[], statuses: Statuses, tracking: Tracking, now: Date = new Date()): BacklinkSummary {
  let submitted = 0, withListingUrl = 0, live = 0, dofollow = 0
  for (const d of dirs) {
    const status = statuses[d.id] || "todo"
    if (status === "submitted" || status === "approved") submitted++
    const e = tracking[d.id]
    if (!e) continue
    if (e.listingUrl) withListingUrl++
    if (e.backlink?.status === "live") {
      live++
      if (e.backlink.dofollow) dofollow++
    }
  }
  return { submitted, withListingUrl, live, dofollow, needsAttention: attentionItems(dirs, statuses, tracking, now).filter(i => i.kind !== "nofollow").length }
}

function csvCell(value: string | number | undefined): string {
  let v = value === undefined ? "" : String(value)
  // Stop spreadsheet apps from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

interface ReportDir extends DirLike { url: string; da: number; tier: string }

/** One row per directory with a status, for a spreadsheet or a client report. */
export function buildBacklinkCsv(dirs: ReportDir[], statuses: Statuses, tracking: Tracking): string {
  const header = ["Directory", "Tier", "DA", "Status", "Submitted", "Approved", "Listing URL", "Backlink", "Dofollow", "Rel", "Anchor text", "Last checked", "Note"]
  const rows = dirs
    .filter(d => (statuses[d.id] || "todo") !== "todo" || tracking[d.id]?.listingUrl)
    .map(d => {
      const e = tracking[d.id] || {}
      const b = e.backlink
      return [
        d.name, d.tier, d.da, statuses[d.id] || "todo",
        e.submittedAt?.slice(0, 10), e.approvedAt?.slice(0, 10), e.listingUrl,
        b ? b.status : "not checked", b?.status === "live" ? (b.dofollow ? "yes" : "no") : "",
        b?.rel.join(" "), b?.anchorText, b?.checkedAt?.slice(0, 16).replace("T", " "), b?.message,
      ].map(csvCell).join(",")
    })
  return [header.join(","), ...rows].join("\r\n") + "\r\n"
}

function icsText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n")
}

function icsDate(d: Date): string {
  return d.toISOString().slice(0, 10).replace(/-/g, "")
}

/** Folds lines longer than 75 octets, as the calendar format requires. */
function foldLine(line: string): string {
  const out: string[] = []
  let rest = line
  while (new TextEncoder().encode(rest).length > 75) {
    let cut = 75
    while (new TextEncoder().encode(rest.slice(0, cut)).length > 75) cut--
    out.push(rest.slice(0, cut))
    rest = " " + rest.slice(cut)
  }
  out.push(rest)
  return out.join("\r\n")
}

/**
 * A calendar file with one all-day reminder per submission that isn't live yet, on its
 * follow-up date (or tomorrow, when that date has passed). Works with Google Calendar,
 * Apple Calendar and Outlook, and needs no account.
 */
export function buildFollowUpIcs(
  dirs: (DirLike & { submitUrl: string })[],
  statuses: Statuses,
  tracking: Tracking,
  productName: string,
  now: Date = new Date()
): { ics: string; count: number } {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LaunchList//Follow-up reminders//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"]
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  const tomorrow = new Date(now.getTime() + DAY)
  let count = 0
  for (const d of dirs) {
    if ((statuses[d.id] || "todo") !== "submitted") continue
    const e = tracking[d.id] || {}
    if (e.backlink?.status === "live") continue
    const submitted = e.submittedAt ? new Date(e.submittedAt) : now
    let due = new Date(submitted.getTime() + FOLLOW_UP_DAYS * DAY)
    if (due < tomorrow) due = tomorrow
    const end = new Date(due.getTime() + DAY)
    const product = productName.trim() || "your product"
    lines.push(
      "BEGIN:VEVENT",
      `UID:launchlist-${d.id}-${icsDate(submitted)}@launchlist`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(due)}`,
      `DTEND;VALUE=DATE:${icsDate(end)}`,
      `SUMMARY:${icsText(`Follow up: ${product} on ${d.name}`)}`,
      `DESCRIPTION:${icsText(`Is ${product} live on ${d.name} yet? If not, send a short follow-up. Then update the card in LaunchList (paste the listing URL and press Check).`)}`,
      `URL:${icsText(e.listingUrl || d.submitUrl)}`,
      "END:VEVENT"
    )
    count++
  }
  lines.push("END:VCALENDAR")
  return { ics: lines.map(foldLine).join("\r\n") + "\r\n", count }
}

/** Keeps only well-formed tracking entries for known directories (used when importing a backup). */
export function sanitizeTracking(raw: unknown, knownIds: Set<string>): Tracking {
  const out: Tracking = {}
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out
  const isoOk = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v))
  for (const [id, value] of Object.entries(raw as Record<string, any>)) {
    if (!knownIds.has(id) || !value || typeof value !== "object") continue
    const e: TrackingEntry = {}
    if (isoOk(value.submittedAt)) e.submittedAt = value.submittedAt
    if (isoOk(value.approvedAt)) e.approvedAt = value.approvedAt
    if (isoOk(value.lastLiveAt)) e.lastLiveAt = value.lastLiveAt
    if (typeof value.listingUrl === "string" && /^https?:\/\//i.test(value.listingUrl) && value.listingUrl.length <= 2000) e.listingUrl = value.listingUrl
    const b = value.backlink
    if (b && typeof b === "object" && ["live", "missing", "unreachable", "invalid"].includes(b.status) && isoOk(b.checkedAt)) {
      e.backlink = {
        status: b.status,
        dofollow: b.dofollow === true,
        rel: Array.isArray(b.rel) ? b.rel.filter((r: unknown) => typeof r === "string").slice(0, 5) : [],
        anchorText: typeof b.anchorText === "string" ? b.anchorText.slice(0, 200) : undefined,
        href: typeof b.href === "string" ? b.href.slice(0, 2000) : undefined,
        indirect: b.indirect === true || undefined,
        pageNoindex: b.pageNoindex === true || undefined,
        httpStatus: typeof b.httpStatus === "number" ? b.httpStatus : undefined,
        message: typeof b.message === "string" ? b.message.slice(0, 300) : "",
        checkedAt: b.checkedAt,
      }
    }
    if (Object.keys(e).length) out[id] = e
  }
  return out
}

/** Sends listings to /api/backlinks/check in batches and returns every result. */
export async function requestBacklinkChecks(
  siteUrl: string,
  items: { directoryId: string; listingUrl: string }[],
  batchSize: number,
  fetchImpl: typeof fetch = fetch
): Promise<{ results: Record<string, BacklinkResult>; error?: string }> {
  const results: Record<string, BacklinkResult> = {}
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    try {
      const res = await fetchImpl("/api/backlinks/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteUrl, items: batch }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return { results, error: data?.error || `The check failed (${res.status}). Try again later.` }
      Object.assign(results, data.results || {})
    } catch {
      return { results, error: "Couldn't reach LaunchList's checker. Check your connection and try again." }
    }
  }
  return { results }
}
