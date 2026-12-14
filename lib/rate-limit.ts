// Simple in-memory rate limit, per server instance. Good enough to stop accidents and casual
// abuse of endpoints that make outbound requests; not a replacement for a shared store.

export interface RateLimiter {
  /** Records n uses for key. False when that would go over the limit (nothing is recorded then). */
  take(key: string, n?: number, now?: number): boolean
  reset(): void
}

export function createRateLimiter(maxPerWindow: number, windowMs: number): RateLimiter {
  const usage = new Map<string, { start: number; count: number }>()
  return {
    take(key, n = 1, now = Date.now()) {
      const entry = usage.get(key)
      if (!entry || now - entry.start > windowMs) {
        if (n > maxPerWindow) return false
        if (usage.size > 5000) usage.clear()
        usage.set(key, { start: now, count: n })
        return true
      }
      if (entry.count + n > maxPerWindow) return false
      entry.count += n
      return true
    },
    reset() {
      usage.clear()
    },
  }
}

/** The caller's IP as the hosting platform reports it, or "local". */
export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local"
}
