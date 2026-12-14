import { NextResponse } from "next/server"
import { directories } from "@/lib/directories"
import { createRateLimiter, clientIp } from "@/lib/rate-limit"
import { BACKLINK_CHECK_MAX_ITEMS, allowedListingHosts, checkListing, mapWithConcurrency, registrableHost, type BacklinkResult } from "@/lib/backlinks"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
// Checking a batch of pages can take a while on a slow directory.
export const maxDuration = 60

const MAX_ITEMS = BACKLINK_CHECK_MAX_ITEMS
const CONCURRENCY = 4

// Stops the endpoint being used to hammer directories: 120 page checks per IP per 10 minutes.
const backlinkLimiter = createRateLimiter(120, 10 * 60 * 1000)

const byId = new Map(directories.map(d => [d.id, d]))

/**
 * POST /api/backlinks/check
 * Body: { siteUrl: "https://myapp.com", items: [{ directoryId: "betalist", listingUrl: "https://betalist.com/startups/myapp" }] }
 * Returns: { results: { [directoryId]: BacklinkResult } }
 *
 * Only reads public listing pages on each directory's own site. It never submits anything.
 */
export async function POST(req: Request) {
  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Send JSON with siteUrl and items." }, { status: 400 })
  }
  const siteUrl = typeof body?.siteUrl === "string" ? body.siteUrl.trim() : ""
  if (!registrableHost(siteUrl)) {
    return NextResponse.json({ error: "Add your product URL to your profile first." }, { status: 400 })
  }
  const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : []
  if (rawItems.length === 0) return NextResponse.json({ results: {} })
  if (rawItems.length > MAX_ITEMS) {
    return NextResponse.json({ error: `Check at most ${MAX_ITEMS} listings at a time.` }, { status: 400 })
  }

  const items: { directoryId: string; listingUrl: string }[] = []
  const seen = new Set<string>()
  for (const raw of rawItems) {
    const it = raw as any
    if (!it || typeof it.directoryId !== "string" || typeof it.listingUrl !== "string") continue
    if (!byId.has(it.directoryId) || seen.has(it.directoryId)) continue
    seen.add(it.directoryId)
    items.push({ directoryId: it.directoryId, listingUrl: it.listingUrl.slice(0, 2000) })
  }

  if (!backlinkLimiter.take(clientIp(req), items.length)) {
    return NextResponse.json({ error: "Too many checks for now. Try again in a few minutes." }, { status: 429, headers: { "Retry-After": "600" } })
  }

  const checked = await mapWithConcurrency(items, CONCURRENCY, async item => {
    const dir = byId.get(item.directoryId)!
    return checkListing(item.listingUrl, siteUrl, allowedListingHosts(dir))
  })
  const results: Record<string, BacklinkResult> = {}
  items.forEach((item, i) => { results[item.directoryId] = checked[i] })
  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } })
}
