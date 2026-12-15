"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Rocket } from "lucide-react"
import { startCheckout } from "@/lib/stripe"
import { setPaidUser } from "@/lib/utils"

export function BuyButton({ className = "" }: { className?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [canceled, setCanceled] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Stripe sends people who press "back" on the payment page to /pricing?canceled=true.
    setCanceled(new URLSearchParams(window.location.search).get("canceled") === "true")
  }, [])

  const buy = async () => {
    setBusy(true)
    setError("")
    setCanceled(false)
    const result = await startCheckout()
    if (result.kind === "redirect") {
      window.location.href = result.url
      return
    }
    if (result.kind === "test-mode") {
      // Stripe not set up yet (development only): unlock locally so the paid flow can be tried.
      setPaidUser(true)
      router.push("/dashboard")
      return
    }
    setError(result.message)
    setBusy(false)
  }

  return (
    <div className="space-y-2">
      {canceled && <p role="status" className="text-xs text-center rounded border bg-zinc-50 p-2">Checkout canceled. You were not charged.</p>}
      <Button className={className} onClick={buy} disabled={busy}>
        {busy ? "Opening secure checkout..." : <>Get Lifetime Access - $69 <Rocket className="ml-2 h-4 w-4" aria-hidden="true" /></>}
      </Button>
      {error && <p role="alert" className="text-xs text-red-600 text-center">{error}</p>}
    </div>
  )
}
