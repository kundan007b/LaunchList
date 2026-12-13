"use client"
import { useEffect, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Lock, X } from "lucide-react"

interface Props {
  open: boolean
  onClose: () => void
  onUnlock: () => void
  busy: boolean
  error: string
  total: number
  freeLimit: number
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** The "Unlock all directories" dialog. Closes with Escape, the X button or a click outside. */
export function PaywallDialog({ open, onClose, onUnlock, busy, error, total, freeLimit }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const unlockRef = useRef<HTMLButtonElement>(null)
  // Kept in a ref so a new onClose function from the parent does not re-run the effect (and move focus).
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    unlockRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== "Tab" || !dialogRef.current) return
      // Keep keyboard focus inside the dialog while it is open.
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) return
      const first = items[0], last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="paywall-title" aria-describedby="paywall-desc" className="max-w-md w-full">
        <Card className="relative">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded p-1 text-zinc-500 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <CardContent className="p-6">
            <h2 id="paywall-title" className="font-bold text-xl flex items-center gap-2 pr-6"><Lock className="h-5 w-5" aria-hidden="true" />Unlock all {total} directories</h2>
            <p id="paywall-desc" className="text-sm text-muted-foreground mt-2">The free plan unlocks the first {freeLimit} directories. Get lifetime access to all of them for $69, paid once. Directories added later are included.</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" />Unlimited 1-Click pre-filled links</li>
              <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" />Copy-paste blocks for every other directory</li>
              <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" />Progress tracking, export and import</li>
              <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" />7-day money-back guarantee</li>
            </ul>
            <div className="mt-6 flex gap-2">
              <Button ref={unlockRef} className="flex-1 bg-black text-white" onClick={onUnlock} disabled={busy}>{busy ? "Opening checkout..." : "Unlock for $69"}</Button>
              <Button variant="outline" onClick={onClose}>Not now</Button>
            </div>
            {error && <p role="alert" className="text-xs text-red-600 mt-3">{error}</p>}
            <p className="text-xs text-center text-muted-foreground mt-3">Secure payment by Stripe. You come back here unlocked after paying.</p>
            <div className="mt-3 text-center text-xs">
              <Link href="/pricing" className="underline">View pricing page</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
