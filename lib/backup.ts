import { ProductProfile, emptyProfile } from "./utils"
import { sanitizeTracking, type Tracking } from "./tracking"

export type DirectoryStatus = "todo" | "submitted" | "approved" | "rejected"
const STATUSES = new Set<DirectoryStatus>(["todo", "submitted", "approved", "rejected"])

/**
 * Reads a backup made with "Export Progress". Keeps only known profile fields, known
 * directory ids and valid statuses, so a hand-edited or old file can't break the dashboard.
 */
export function parseBackup(
  text: string,
  knownIds: Set<string>
): { profile: ProductProfile; statuses: Record<string, DirectoryStatus>; tracking: Tracking; skipped: number } | { error: string } {
  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    return { error: "This file is not a LaunchList backup (it is not valid JSON)." }
  }
  const raw = data?.profile
  if (!raw || typeof raw !== "object" || typeof raw.name !== "string" || !raw.name.trim() || typeof raw.url !== "string" || !raw.url.trim()) {
    return { error: "This file is not a LaunchList backup (no product name and URL found)." }
  }
  const profile = { ...emptyProfile }
  for (const key of Object.keys(emptyProfile) as (keyof ProductProfile)[]) {
    if (typeof raw[key] === "string") profile[key] = raw[key]
  }
  const statuses: Record<string, DirectoryStatus> = {}
  let skipped = 0
  if (data.statuses && typeof data.statuses === "object") {
    for (const [id, status] of Object.entries(data.statuses)) {
      if (knownIds.has(id) && STATUSES.has(status as DirectoryStatus)) statuses[id] = status as DirectoryStatus
      else skipped++
    }
  }
  // Listing addresses and backlink checks (added in a later version; older backups have none).
  const tracking = sanitizeTracking(data.tracking, knownIds)
  return { profile, statuses, tracking, skipped }
}
