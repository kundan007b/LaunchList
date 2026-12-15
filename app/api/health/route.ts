import { NextResponse } from "next/server"
import { getConfigWarnings, getPaymentMode } from "@/lib/config"
import { isSupabaseConfigured } from "@/lib/supabase"

export const dynamic = "force-dynamic"

// Quick check for the site owner after deploying: open /api/health.
// Shows only which features are switched on and plain-language warnings, never a key.
export async function GET() {
  const warnings = getConfigWarnings()
  return NextResponse.json({
    ok: true,
    payments: getPaymentMode(),
    accounts: isSupabaseConfigured() ? "supabase" : "local",
    siteUrlSet: !!process.env.NEXT_PUBLIC_SITE_URL,
    warnings,
  }, { headers: { "Cache-Control": "no-store" } })
}
