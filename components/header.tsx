"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Rocket, Sparkles } from "lucide-react"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="h-8 w-8 rounded-lg bg-black text-white flex items-center justify-center">
            <Rocket className="h-5 w-5" />
          </div>
          LaunchList
          <span className="ml-2 hidden sm:inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            100+ dirs
          </span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link href="/dashboard" className="text-sm font-medium hover:underline hidden sm:block">Dashboard</Link>
          <Link href="/pricing" className="text-sm font-medium hover:underline hidden sm:block">Pricing</Link>
          <Link href="/affiliates" className="text-sm font-medium hover:underline hidden sm:block">Affiliates</Link>
          <Link href="/auth" className="text-sm font-medium hover:underline hidden sm:block">Login</Link>
          <Link href="/dashboard">
            <Button size="sm" className="bg-black text-white hover:bg-black/90">
              <Sparkles className="mr-2 h-4 w-4" />Launch Now
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}
