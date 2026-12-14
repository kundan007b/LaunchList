"use client"
import { Directory } from "@/lib/directories"
import { ProductProfile as ProfileType, generatePrefillUrl, copyToClipboard } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, Copy, Check, Clock, Sparkles, Link2, Lock, RefreshCw, Search } from "lucide-react"
import { memo, useEffect, useMemo, useState } from "react"
import { allowedListingHosts, validateListingUrl } from "@/lib/backlinks"
import type { TrackingEntry } from "@/lib/tracking"

interface Props {
  directory: Directory;
  profile: ProfileType;
  status: "todo" | "submitted" | "approved" | "rejected";
  onStatusChange: (id: string, status: Props["status"]) => void;
  isLocked?: boolean;
  onLockedClick?: () => void;
  /** Listing address and last backlink check for this directory. */
  tracking?: TrackingEntry;
  /** Saves the listing address (already checked to be on the directory's site). */
  onListingUrlSave?: (id: string, url: string) => void;
  /** Checks this listing for a backlink now. */
  onCheck?: (id: string) => void;
  checking?: boolean;
}

/** One directory in the dashboard. Memoized: with 100+ cards, typing in the search box or
 * changing one status should not rebuild every card. */
export const DirectoryCard = memo(function DirectoryCard({ directory, profile, status, onStatusChange, isLocked, onLockedClick, tracking, onListingUrlSave, onCheck, checking }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const prefillUrl = useMemo(() => buildPrefillLink(directory, profile), [directory, profile])
  const copyText = useMemo(() => buildCopyText(profile), [profile])

  const copyBlock = async () => {
    const ok = await copyToClipboard(copyText)
    if (ok) {
      setCopied("block")
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const copyLink = async () => {
    const ok = await copyToClipboard(prefillUrl)
    if (ok) {
      setCopied("link")
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const statusColors = {
    todo: "bg-zinc-100 text-zinc-700",
    submitted: "bg-blue-100 text-blue-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  }

  const handleSubmitClick = () => {
    if (isLocked) {
      onLockedClick?.()
      return
    }
    const url = directory.type === "prefill" ? prefillUrl : directory.submitUrl
    const win = window.open(url, "_blank")
    if (win) win.opener = null
  }

  return (
    <Card id={`dir-${directory.id}`} tabIndex={-1} role="group" aria-label={directory.name} className={`overflow-hidden transition-all hover:shadow-md relative scroll-mt-24 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus:ring-2 focus:ring-black ${isLocked ? "opacity-60" : ""} ${status === "approved" ? "ring-2 ring-green-200" : status === "submitted" ? "ring-1 ring-blue-200" : ""}`}>
      {isLocked && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] z-10 flex items-center justify-center">
          <Button size="sm" className="bg-black text-white" onClick={onLockedClick} aria-label={`Unlock ${directory.name} ($69 for all directories)`}><Lock className="h-3 w-3 mr-1" aria-hidden="true" />Unlock $69</Button>
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold truncate">{directory.name}</h3>
              <Badge variant="secondary" className="text-[10px]">DA {directory.da}</Badge>
              {directory.free ? <Badge variant="outline" className="text-[10px]">Free</Badge> : <Badge className="text-[10px] bg-amber-100 text-amber-900 hover:bg-amber-100">Paid listing</Badge>}
              {directory.type === "prefill" && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full"><Sparkles className="h-3 w-3" aria-hidden="true" />1-Click</span>}
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{directory.description}</p>
            <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><Link2 className="h-3 w-3" />{directory.traffic}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{directory.estimatedTimeSaved}m saved</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColors[status]}`}>{status}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            <select aria-label={`Status for ${directory.name}`} value={status} onChange={e => onStatusChange(directory.id, e.target.value as any)} className="text-xs border rounded px-2 py-1 bg-white" disabled={isLocked}>
              <option value="todo">Todo</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <Button size="sm" className="flex-1 h-8 bg-black text-white hover:bg-black/90" onClick={handleSubmitClick}>
            <ExternalLink className="h-3 w-3 mr-1" />{directory.type === "prefill" ? "1-Click Submit" : "Open Form"}
          </Button>
          <Button size="sm" variant="outline" className="h-8 px-2" onClick={directory.type === "prefill" ? copyLink : copyBlock} disabled={isLocked} title={directory.type === "prefill" ? "Copy pre-filled link" : "Copy all your details"} aria-label={directory.type === "prefill" ? "Copy pre-filled link" : "Copy all your details"}>
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </Button>
        </div>

        {directory.type === "copy-paste" && (
          <details className="mt-3">
            <summary className="text-xs cursor-pointer text-muted-foreground hover:text-black">Show copy-paste block</summary>
            <pre className="mt-2 text-[11px] bg-zinc-50 p-3 rounded border overflow-auto whitespace-pre-wrap max-h-48">{copyText}</pre>
          </details>
        )}

        {(status === "submitted" || status === "approved") && !isLocked && (
          <BacklinkPanel directory={directory} productName={profile.name} tracking={tracking} onSave={onListingUrlSave} onCheck={onCheck} checking={checking} />
        )}

        {directory.type === "prefill" && (
          <details className="mt-2">
            <summary className="text-[11px] cursor-pointer text-muted-foreground">Prefill URL preview</summary>
            <p className="mt-1 text-[10px] break-all bg-violet-50 p-2 rounded border text-violet-800">{prefillUrl}</p>
          </details>
        )}
      </CardContent>
    </Card>
  )
})

const BADGES: Record<string, { label: string; className: string }> = {
  dofollow: { label: "Live · dofollow", className: "bg-green-100 text-green-800" },
  nofollow: { label: "Live · nofollow", className: "bg-amber-100 text-amber-900" },
  missing: { label: "No link found", className: "bg-red-100 text-red-800" },
  unreachable: { label: "Check by hand", className: "bg-zinc-200 text-zinc-800" },
  invalid: { label: "Fix the address", className: "bg-red-100 text-red-800" },
  unchecked: { label: "Not checked yet", className: "bg-zinc-100 text-zinc-700" },
}

function badgeFor(entry?: TrackingEntry) {
  const b = entry?.backlink
  if (!b) return BADGES.unchecked
  if (b.status === "live") return b.dofollow ? BADGES.dofollow : BADGES.nofollow
  return BADGES[b.status]
}

/** Listing address + backlink status, shown once a card is Submitted or Approved. */
function BacklinkPanel({ directory, productName, tracking, onSave, onCheck, checking }: {
  directory: Directory; productName: string; tracking?: TrackingEntry
  onSave?: (id: string, url: string) => void; onCheck?: (id: string) => void; checking?: boolean
}) {
  const saved = tracking?.listingUrl || ""
  const [draft, setDraft] = useState(saved)
  const [error, setError] = useState("")
  useEffect(() => { setDraft(saved) }, [saved])
  const hosts = useMemo(() => allowedListingHosts(directory), [directory])

  const commit = () => {
    const value = draft.trim()
    if (value === saved) { setError(""); return }
    if (!value) { setError(""); onSave?.(directory.id, ""); return }
    const result = validateListingUrl(value, hosts)
    if (!result.ok) { setError(result.error); return }
    setError("")
    setDraft(result.url)
    onSave?.(directory.id, result.url)
  }

  const badge = badgeFor(tracking)
  const b = tracking?.backlink
  const findUrl = `https://www.google.com/search?q=${encodeURIComponent(`site:${hosts[0] || directory.url} "${productName}"`)}`

  return (
    <div className="mt-3 rounded border bg-zinc-50 p-2 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium">Backlink</span>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${badge.className}`}>{badge.label}</span>
      </div>
      <div className="flex gap-1">
        <input
          type="url"
          inputMode="url"
          aria-label={`Listing URL for ${directory.name}`}
          placeholder={`Your listing on ${hosts[0] || "the directory"}`}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); commit() } }}
          className="flex-1 min-w-0 text-[11px] border rounded px-2 py-1 bg-white"
        />
        <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-[11px]" disabled={!saved || checking} onClick={() => onCheck?.(directory.id)} aria-label={`Check backlink on ${directory.name}`} title="Check the listing page for a link to your site">
          <RefreshCw className={`h-3 w-3 ${checking ? "animate-spin" : ""}`} aria-hidden="true" />
        </Button>
      </div>
      {error && <p role="alert" className="text-[11px] text-red-700">{error}</p>}
      {b ? (
        <p className="text-[11px] text-muted-foreground">{b.message} <span className="whitespace-nowrap">Checked {new Date(b.checkedAt).toLocaleDateString()}.</span></p>
      ) : !saved ? (
        <p className="text-[11px] text-muted-foreground">When your listing is up, paste its address and LaunchList checks the link for you every day.{productName ? <> <a href={findUrl} target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-0.5"><Search className="h-3 w-3" aria-hidden="true" />Find it</a></> : null}</p>
      ) : null}
    </div>
  )
}

function buildPrefillLink(directory: Directory, profile: ProfileType): string {
  if (directory.type !== "prefill" || !directory.paramMapping) return directory.submitUrl
  const params: Record<string, string> = {
    name: profile.name,
    url: profile.url,
    tagline: profile.tagline,
    description: profile.description,
    longDescription: profile.longDescription,
  }
  return generatePrefillUrl(directory.submitUrl, params, directory.paramMapping)
}

/** The copy-paste block: only fields the user filled in. An uploaded logo is a huge data: URL, so it is left out. */
export function buildCopyText(profile: ProfileType): string {
  return [
    ["Name", profile.name],
    ["URL", profile.url],
    ["Tagline", profile.tagline],
    ["Description", profile.description],
    ["Long Description", profile.longDescription],
    ["Categories", profile.categories],
    ["Twitter", profile.twitter],
    ["Pricing", profile.pricing],
    ["Logo", profile.logo && !profile.logo.startsWith("data:") ? profile.logo : ""],
  ].filter(([, v]) => v && v.trim()).map(([k, v]) => `${k}: ${v}`).join("\n")
}
