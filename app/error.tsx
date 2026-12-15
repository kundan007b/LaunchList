"use client"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container py-24 max-w-xl text-center" role="alert">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">Sorry, this page hit an error. Your profile and progress are saved in this browser, so nothing is lost. Try again, or reload the page.</p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={reset} className="bg-black text-white hover:bg-black/90">Try again</Button>
        <Button asChild variant="outline"><Link href="/">Back to home</Link></Button>
      </div>
      {error.digest && <p className="mt-6 text-xs text-muted-foreground">Error reference: {error.digest}</p>}
    </div>
  )
}
