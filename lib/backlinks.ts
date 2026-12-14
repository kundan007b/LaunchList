// Backlink checking: does a directory listing page link to the user's site, and is that link
// "dofollow" (passes SEO value) or marked nofollow / ugc / sponsored?
//
// The pure helpers here (URL rules, HTML parsing) are used in the browser and on the server.
// checkListing() does the network request and only runs on the server (app/api/backlinks/check).

export type BacklinkStatus = "live" | "missing" | "unreachable" | "invalid"

export interface BacklinkResult {
  /** live: a link to your site is on the page. missing: page loads but has no link (or 404).
   * unreachable: the directory blocked or failed the check, so check by hand. invalid: bad address. */
  status: BacklinkStatus
  /** True when at least one direct link has no nofollow / ugc / sponsored and the page allows following. */
  dofollow: boolean
  /** rel values on the link that was found, e.g. ["nofollow"]. */
  rel: string[]
  anchorText?: string
  href?: string
  /** The link goes through the directory's own redirect (e.g. /out?url=...). Usually no SEO value. */
  indirect?: boolean
  /** The page asks search engines not to index it, so the link counts for little. */
  pageNoindex?: boolean
  httpStatus?: number
  /** Plain-language summary shown on the card. */
  message: string
  /** ISO time of the check. */
  checkedAt: string
}

export interface FoundLink {
  href: string
  rel: string[]
  anchorText: string
  indirect: boolean
}

/** "https://www.Example.com/x" -> "example.com". Returns "" for anything that isn't an http(s) URL. */
export function registrableHost(url: string): string {
  try {
    const u = new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`)
    if (u.protocol !== "http:" && u.protocol !== "https:") return ""
    return u.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "")
  } catch {
    return ""
  }
}

/** True when `host` is `domain` or one of its subdomains. */
export function hostMatches(host: string, domain: string): boolean {
  if (!host || !domain) return false
  const h = host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "")
  return h === domain || h.endsWith(`.${domain}`)
}

/** Hosts a listing for this directory may live on: the directory's site and its submit site. */
export function allowedListingHosts(directory: { url: string; submitUrl: string }): string[] {
  return Array.from(new Set([registrableHost(directory.url), registrableHost(directory.submitUrl)].filter(Boolean)))
}

/**
 * Checks an address the user pasted as their listing page. It must be a plain http(s) address
 * on the directory's own site, because the server fetches it: this keeps the checker from being
 * pointed at other sites or private network addresses.
 */
export function validateListingUrl(listingUrl: string, allowedHosts: string[]): { ok: true; url: string } | { ok: false; error: string } {
  const raw = listingUrl.trim()
  if (!raw) return { ok: false, error: "Paste the address of your listing page." }
  let u: URL
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return { ok: false, error: "That doesn't look like a web address." }
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { ok: false, error: "Use an http or https address." }
  if (u.username || u.password) return { ok: false, error: "Remove the user name or password from the address." }
  if (u.port) return { ok: false, error: "Use the listing's normal address, without a port number." }
  if (!allowedHosts.some(d => hostMatches(u.hostname, d))) {
    return { ok: false, error: `Use the address of your listing on ${allowedHosts[0] || "the directory's site"}.` }
  }
  u.hash = ""
  return { ok: true, url: u.toString() }
}

const ENTITY_MAP: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'", "#x27": "'", "#x2F": "/", "#47": "/" }

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, code: string) => {
    if (ENTITY_MAP[code]) return ENTITY_MAP[code]
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m
    }
    return m
  })
}

function parseAttributes(attrText: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m: RegExpExecArray | null
  while ((m = re.exec(attrText))) {
    const name = m[1].toLowerCase()
    if (!(name in attrs)) attrs[name] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "")
  }
  return attrs
}

/** Removes comments, scripts, styles and templates so links inside them are not counted. */
function stripNonContent(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
}

/** Reads <meta name="robots"> (and googlebot) for nofollow / noindex. */
export function readMetaRobots(html: string): { nofollow: boolean; noindex: boolean } {
  let nofollow = false
  let noindex = false
  const re = /<meta\b([^>]*)>/gi
  let m: RegExpExecArray | null
  const clean = stripNonContent(html)
  while ((m = re.exec(clean))) {
    const attrs = parseAttributes(m[1])
    const name = (attrs.name || "").toLowerCase()
    if (name !== "robots" && name !== "googlebot") continue
    const content = (attrs.content || "").toLowerCase()
    if (/\bnofollow\b|\bnone\b/.test(content)) nofollow = true
    if (/\bnoindex\b|\bnone\b/.test(content)) noindex = true
  }
  return { nofollow, noindex }
}

/** Reads an X-Robots-Tag header value the same way. */
export function readRobotsHeader(value: string | null | undefined): { nofollow: boolean; noindex: boolean } {
  const v = (value || "").toLowerCase()
  return { nofollow: /\bnofollow\b|\bnone\b/.test(v), noindex: /\bnoindex\b|\bnone\b/.test(v) }
}

/** True when a query value of this link points at the user's domain (a redirect wrapper). */
function pointsAtDomainViaQuery(u: URL, domain: string): boolean {
  for (const value of Array.from(u.searchParams.values())) {
    const host = registrableHost(value.startsWith("//") ? `https:${value}` : value)
    if (host && /^(https?:)?\/\//i.test(value) && hostMatches(host, domain)) return true
  }
  return false
}

/**
 * Finds every <a href> on the page that points at the user's site, directly or through the
 * directory's redirect. pageUrl resolves relative links.
 */
export function findBacklinks(html: string, siteUrl: string, pageUrl: string): FoundLink[] {
  const domain = registrableHost(siteUrl)
  if (!domain) return []
  const found: FoundLink[] = []
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi
  const clean = stripNonContent(html)
  let m: RegExpExecArray | null
  while ((m = re.exec(clean))) {
    const attrs = parseAttributes(m[1])
    const rawHref = (attrs.href || "").trim()
    if (!rawHref || /^(javascript|mailto|tel|data):/i.test(rawHref)) continue
    let u: URL
    try { u = new URL(rawHref, pageUrl) } catch { continue }
    if (u.protocol !== "http:" && u.protocol !== "https:") continue
    const direct = hostMatches(u.hostname, domain)
    const indirect = !direct && pointsAtDomainViaQuery(u, domain)
    if (!direct && !indirect) continue
    const rel = (attrs.rel || "").toLowerCase().split(/\s+/).filter(Boolean)
    const anchorText = decodeEntities(m[2].replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 200)
    found.push({ href: u.toString(), rel, anchorText, indirect })
  }
  return found
}

const NO_FOLLOW_RELS = ["nofollow", "ugc", "sponsored"]

function isFollowed(link: FoundLink): boolean {
  return !link.indirect && !link.rel.some(r => NO_FOLLOW_RELS.includes(r))
}

/** Turns a fetched page into a result. Exported so it can be tested without a network. */
export function analyzeListingPage(
  html: string,
  opts: { siteUrl: string; pageUrl: string; httpStatus?: number; robotsHeader?: string | null; now?: Date }
): BacklinkResult {
  const checkedAt = (opts.now || new Date()).toISOString()
  const links = findBacklinks(html, opts.siteUrl, opts.pageUrl)
  const meta = readMetaRobots(html)
  const header = readRobotsHeader(opts.robotsHeader)
  const pageNofollow = meta.nofollow || header.nofollow
  const pageNoindex = meta.noindex || header.noindex
  if (links.length === 0) {
    return {
      status: "missing", dofollow: false, rel: [], httpStatus: opts.httpStatus, pageNoindex,
      message: "The page loads, but there is no link to your site on it yet.",
      checkedAt,
    }
  }
  // Best link first: followed direct, then direct with nofollow, then a redirect link.
  const best = links.find(isFollowed) || links.find(l => !l.indirect) || links[0]
  const dofollow = isFollowed(best) && !pageNofollow
  let message: string
  if (dofollow) message = pageNoindex ? "Live dofollow link, but the page is set to noindex, so it may count for little." : "Live dofollow link to your site."
  else if (best.indirect) message = "Live, but the link goes through the directory's redirect, which usually passes no SEO value."
  else if (pageNofollow) message = "Live, but the whole page is set to nofollow."
  else message = `Live, but marked ${best.rel.filter(r => NO_FOLLOW_RELS.includes(r)).join(" / ")}.`
  return {
    status: "live", dofollow, rel: best.rel, anchorText: best.anchorText, href: best.href,
    indirect: best.indirect || undefined, pageNoindex: pageNoindex || undefined,
    httpStatus: opts.httpStatus, message, checkedAt,
  }
}

export interface CheckOptions {
  fetchImpl?: typeof fetch
  timeoutMs?: number
  maxBytes?: number
  maxRedirects?: number
  now?: Date
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return (await res.text()).slice(0, maxBytes)
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  while (total < maxBytes) {
    const { done, value } = await reader.read()
    if (done || !value) break
    chunks.push(value)
    total += value.byteLength
  }
  reader.cancel().catch(() => {})
  const all = new Uint8Array(Math.min(total, maxBytes))
  let offset = 0
  for (const c of chunks) {
    const part = c.subarray(0, Math.min(c.byteLength, all.byteLength - offset))
    all.set(part, offset)
    offset += part.byteLength
    if (offset >= all.byteLength) break
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(all)
}

/**
 * Fetches a listing page (server only) and checks it for a link to siteUrl. Redirects are
 * followed by hand, at most maxRedirects times, and every hop must stay on the directory's site.
 */
export async function checkListing(
  listingUrl: string,
  siteUrl: string,
  allowedHosts: string[],
  opts: CheckOptions = {}
): Promise<BacklinkResult> {
  const now = opts.now || new Date()
  const checkedAt = now.toISOString()
  const fail = (status: BacklinkStatus, message: string, httpStatus?: number): BacklinkResult =>
    ({ status, dofollow: false, rel: [], message, httpStatus, checkedAt })

  if (!registrableHost(siteUrl)) return fail("invalid", "Your product URL is missing or not valid, so there is nothing to look for.")
  const first = validateListingUrl(listingUrl, allowedHosts)
  if (!first.ok) return fail("invalid", first.error)

  const fetchImpl = opts.fetchImpl || fetch
  const timeoutMs = opts.timeoutMs ?? 10_000
  const maxBytes = opts.maxBytes ?? 2_000_000
  const maxRedirects = opts.maxRedirects ?? 4
  let url = first.url

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    let res: Response
    try {
      res = await fetchImpl(url, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; LaunchListBacklinkChecker/1.0)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
        },
      })
    } catch (e: any) {
      clearTimeout(timer)
      return fail("unreachable", e?.name === "AbortError" ? "The directory took too long to answer. Check this one by hand." : "Couldn't reach the directory. Check this one by hand.")
    }

    if (res.status >= 300 && res.status < 400) {
      clearTimeout(timer)
      const location = res.headers.get("location")
      if (!location) return fail("unreachable", "The directory sent a redirect without an address.", res.status)
      let next: URL
      try { next = new URL(location, url) } catch { return fail("unreachable", "The directory sent a broken redirect.", res.status) }
      const ok = validateListingUrl(next.toString(), allowedHosts)
      if (!ok.ok) return fail("missing", "The listing address now redirects away from the directory, so the listing may be gone.", res.status)
      url = ok.url
      continue
    }

    try {
      if (res.status === 404 || res.status === 410) return fail("missing", `The listing page is gone (${res.status}). It may have been removed or never approved.`, res.status)
      if (res.status >= 400) {
        return fail("unreachable", res.status === 403 || res.status === 429
          ? `The directory blocks automatic checks (${res.status}). Check this one by hand.`
          : `The directory answered with an error (${res.status}). Try again later or check by hand.`, res.status)
      }
      const type = (res.headers.get("content-type") || "").toLowerCase()
      if (type && !type.includes("html")) return fail("unreachable", "The listing address isn't a web page.", res.status)
      const html = await readCapped(res, maxBytes)
      return analyzeListingPage(html, { siteUrl, pageUrl: url, httpStatus: res.status, robotsHeader: res.headers.get("x-robots-tag"), now })
    } catch (e: any) {
      return fail("unreachable", e?.name === "AbortError" ? "The directory took too long to answer. Check this one by hand." : "Couldn't read the listing page. Check this one by hand.")
    } finally {
      clearTimeout(timer)
    }
  }
  return fail("unreachable", "The listing address redirects too many times.")
}

/** Runs tasks with at most `limit` running at once, keeping the order of results. */
export async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i], i)
    }
  })
  await Promise.all(workers)
  return results
}

/** Most listings one request to /api/backlinks/check may hold. The dashboard sends batches. */
export const BACKLINK_CHECK_MAX_ITEMS = 20
