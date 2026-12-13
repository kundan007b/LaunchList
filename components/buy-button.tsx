"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Rocket } from "lucide-react"
import { startCheckout } from "@/lib/stripe"
import { setPaidUser } from "@/lib/utils"

export function BuyButton({ className = "" }: { className?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const buy = async () => {
    setBusy(true)
    setError("")
    const result = await startCheckout()
    if (result.kind === "redirect") {
      window.location.href = result.url
      return
    }
    if (result.kind === "test-mode") {
      // Stripe not set up yet: unlock locally so the paid flow can be tried.
      setPaidUser(true)
      router.push("/dashboard")
      return
    }
    setError(result.message)
    setBusy(false)
  }

  return (
    <div className="space-y-2">
      <Button className={className} onClick={buy} disabled={busy}>
        {busy ? "Opening secure checkout..." : <>Get Lifetime Access - $69 <Rocket className="ml-2 h-4 w-4" /></>}
      </Button>
      {error && <p className="text-xs text-red-600 text-center">{error}</p>}
    </div>
  )
}
