// Keeps the directory list current: checks that every directory's submit page still answers.
// Used by `npm run check:directories` (scripts/check-directories.mjs). No imports, so Node can
// run it straight from TypeScript.

export type HealthStatus = "ok" | "moved" | "dead" | "blocked" | "error"

export interface HealthResult {
  id: string
  name: string
  url: string
  status: HealthStatus
  httpStatus?: number
  /** Where the page redirects to, when it moved to another site or path. */
  location?: string
  note: string
}

interface DirLike { id: string; name: string; submitUrl: string }

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, "") } catch { return "" }
}

/** Checks one submit page. Follows up to 5 redirects and reports a move to another site. */
export async function checkSubmitPage(dir: DirLike, fetchImpl: typeof fetch = fetch, timeoutMs = 15_000): Promise<HealthResult> {
  const base = { id: dir.id, name: dir.name, url: dir.submitUrl }
  let url = dir.submitUrl
  for (let hop = 0; hop < 6; hop++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetchImpl(url, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; LaunchListDirectoryCheck/1.0)", Accept: "text/html,*/*;q=0.5" },
      })
      res.body?.cancel().catch(() => {})
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location")
        if (!loc) return { ...base, status: "error", httpStatus: res.status, note: "Redirect without an address." }
        const next = new URL(loc, url).toString()
        if (hostOf(next) !== hostOf(dir.submitUrl)) {
          return { ...base, status: "moved", httpStatus: res.status, location: next, note: "Redirects to another site: the directory may have moved or closed." }
        }
        url = next
        continue
      }
      if (res.status === 404 || res.status === 410) return { ...base, status: "dead", httpStatus: res.status, note: "Submit page not found: update submitUrl or remove the directory." }
      if (res.status === 401 || res.status === 403 || res.status === 429 || res.status === 503) {
        return { ...base, status: "blocked", httpStatus: res.status, note: "Blocks automatic checks or needs a login: open it by hand once." }
      }
      if (res.status >= 400) return { ...base, status: "error", httpStatus: res.status, note: `Answered with an error (${res.status}).` }
      const moved = url !== dir.submitUrl
      return { ...base, status: moved ? "moved" : "ok", httpStatus: res.status, location: moved ? url : undefined, note: moved ? "Works, but at a new address on the same site: consider updating submitUrl." : "OK" }
    } catch (e: any) {
      return { ...base, status: "error", note: e?.name === "AbortError" ? "Timed out." : `Couldn't connect (${e?.cause?.code || e?.message || "network error"}).` }
    } finally {
      clearTimeout(timer)
    }
  }
  return { ...base, status: "error", note: "Too many redirects." }
}

/** Checks every directory, a few at a time, and returns the results in list order. */
export async function checkDirectories(dirs: DirLike[], fetchImpl: typeof fetch = fetch, concurrency = 6): Promise<HealthResult[]> {
  const results: HealthResult[] = new Array(dirs.length)
  let next = 0
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, dirs.length)) }, async () => {
    while (next < dirs.length) {
      const i = next++
      results[i] = await checkSubmitPage(dirs[i], fetchImpl)
    }
  }))
  return results
}

/** Markdown report, problems first, for an issue or a pull request description. */
export function formatHealthReport(results: HealthResult[], date: Date = new Date()): string {
  const order: HealthStatus[] = ["dead", "moved", "error", "blocked", "ok"]
  const sorted = [...results].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))
  const count = (s: HealthStatus) => results.filter(r => r.status === s).length
  const lines = [
    `# Directory check, ${date.toISOString().slice(0, 10)}`,
    "",
    `${results.length} directories: ${count("ok")} OK, ${count("moved")} moved, ${count("dead")} dead, ${count("error")} errors, ${count("blocked")} blocked automatic checks.`,
    "",
    "| Directory | Result | HTTP | Note |",
    "|---|---|---|---|",
    ...sorted.filter(r => r.status !== "ok").map(r => `| ${r.name} (\`${r.id}\`) | ${r.status} | ${r.httpStatus ?? ""} | ${r.note}${r.location ? ` Now: ${r.location}` : ""} |`),
  ]
  if (sorted.every(r => r.status === "ok")) lines.push("| All directories | ok | | |")
  return lines.join("\n") + "\n"
}
