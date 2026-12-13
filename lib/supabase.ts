import { createClient } from "@supabase/supabase-js"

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

// Placeholder values keep createClient from throwing in local mode; the client is only
// used when isSupabaseConfigured() is true.
export const supabase = createClient(
  isSupabaseConfigured() ? supabaseUrl : "https://placeholder.supabase.co",
  isSupabaseConfigured() ? supabaseAnonKey : "placeholder-anon-key"
)

// Schema: see supabase/migrations/001_init.sql (profiles + submissions tables with RLS).
