import type { SupabaseClient } from "@supabase/supabase-js"

// Supabase is optional. Without NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
// the app runs in local mode: profile, progress and login are kept in the browser only.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

export function isSupabaseConfigured(url = supabaseUrl, key = supabaseAnonKey): boolean {
  if (!url || !key) return false
  if (url.includes("your-project") || key.includes("your-anon-key")) return false
  try {
    return new URL(url).protocol === "https:"
  } catch {
    return false
  }
}

let clientPromise: Promise<SupabaseClient> | null = null

/**
 * The Supabase client, loaded on first use. The library is large (~70 kB), so it is only
 * downloaded when Supabase is configured and a page actually needs it.
 */
export function getSupabase(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured()) return Promise.reject(new Error("Supabase is not configured"))
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) => createClient(supabaseUrl, supabaseAnonKey))
  }
  return clientPromise
}

// Schema: see supabase/migrations/001_init.sql (profiles + submissions tables with RLS).
