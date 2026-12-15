import Link from "next/link"
import { Button } from "@/components/ui/button"
import { isSupabaseConfigured } from "@/lib/supabase"
import { totalDirectories } from "@/lib/directories"
import { Rocket, Sparkles } from "lucide-react"

export function Header() {
  // Accounts only do something when Supabase is set up, so the link is hidden otherwise.
  const showLogin = isSupabaseConfigured()
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl shrink-0">
          <div className="h-8 w-8 rounded-lg bg-black text-white flex items-center justify-center" aria-hidden="true">
            <Rocket className="h-5 w-5" />
          </div>
          LaunchList
          <span className="ml-2 hidden md:inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            {totalDirectories} dirs
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-3 sm:gap-4">
          <Link href="/dashboard" className="text-sm font-medium hover:underline hidden sm:block">Dashboard</Link>
          <Link href="/pricing" className="text-sm font-medium hover:underline">Pricing</Link>
          <Link href="/affiliates" className="text-sm font-medium hover:underline hidden md:block">Affiliates</Link>
          {showLogin && <Link href="/auth" className="text-sm font-medium hover:underline hidden sm:block">Login</Link>}
          <Button asChild size="sm" className="bg-black text-white hover:bg-black/90">
            <Link href="/dashboard"><Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />Launch Now</Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
