import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page not found",
}

export default function NotFound() {
  return (
    <div className="container py-24 max-w-xl text-center">
      <p className="text-sm font-semibold text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-bold">This page doesn't exist</h1>
      <p className="mt-4 text-muted-foreground">The link may be old or mistyped. Your profile and progress are safe, they are saved in this browser.</p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Button asChild className="bg-black text-white hover:bg-black/90"><Link href="/dashboard">Go to my dashboard</Link></Button>
        <Button asChild variant="outline"><Link href="/">Back to home</Link></Button>
      </div>
    </div>
  )
}
