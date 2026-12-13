"use client"
import { Directory } from "@/lib/directories"
import { ProductProfile as ProfileType, generatePrefillUrl, copyToClipboard } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, Copy, Check, Clock, Sparkles, Link2, Lock } from "lucide-react"
import { memo, useMemo, useState } from "react"

interface Props {
  directory: Directory;
  profile: ProfileType;
  status: "todo" | "submitted" | "approved" | "rejected";
  onStatusChange: (id: string, status: Props["status"]) => void;
  isLocked?: boolean;
  onLockedClick?: () => void;
}

/** One directory in the dashboard. Memoized: with 100+ cards, typing in the search box or
 * changing one status should not rebuild every card. */
export const DirectoryCard = memo(function DirectoryCard({ directory, profile, status, onStatusChange, isLocked, onLockedClick }: Props) {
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
