import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants.js"
import { getConfigWarnings } from "./lib/env-checks.mjs"

// Basic security headers for every page. No Content-Security-Policy on purpose (it would need
// tuning for Stripe, Supabase and Next's inline scripts); these headers are safe on their own.
// Stripe Checkout is a full-page redirect, so blocking framing does not affect it.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
]

/** @type {(phase: string) => import('next').NextConfig} */
export default function config(phase) {
  // Print configuration problems once per build/start (worker processes inherit the flag).
  if ((phase === PHASE_PRODUCTION_BUILD || phase === PHASE_PRODUCTION_SERVER) && !process.env.LAUNCHLIST_CONFIG_CHECKED) {
    process.env.LAUNCHLIST_CONFIG_CHECKED = "1"
    for (const warning of getConfigWarnings({ ...process.env, NODE_ENV: "production" })) {
      console.warn(`[launchlist] config warning: ${warning}`)
    }
  }
  return {
    poweredByHeader: false,
    async headers() {
      return [{ source: "/:path*", headers: securityHeaders }]
    },
  }
}
