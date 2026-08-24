import { createClient } from "@supabase/supabase-js"

// Placeholder - replace with your Supabase project keys
// Free tier is plenty to start: handles auth + saving progress
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Schema for future implementation:
// Table: profiles
// - id (uuid, pk, references auth.users)
// - product_name, url, tagline, description, logo, twitter, launch_date, categories, long_description, pricing
// - created_at, updated_at
//
// Table: submissions
// - id, user_id, directory_id, status (todo/submitted/approved/rejected), notes, submitted_at
//
// Auth: email + password, or magic link, or OAuth (Twitter/Google)
// RLS: users can only see own data
//
// For MVP we use localStorage, but this client is ready for upgrade.
// To enable: set env vars in Vercel and uncomment auth in dashboard.
