"use client"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { DashboardView } from "@/components/dashboard"
import { ProductProfile, isPaidReturn, setPaidUser, withProfileDefaults } from "@/lib/utils"
import { verifyPayment } from "@/lib/stripe"
import { getContactEmail } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Settings } from "lucide-react"

// The profile form is only needed for first-time visitors and when editing, so returning
// visitors don't download it up front.
const ProfileForm = dynamic(() => import("@/components/profile-form").then(m => m.ProfileForm), {
  loading: () => <div className="h-96 rounded-xl border bg-zinc-50 animate-pulse" aria-label="Loading profile form" />,
})

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProductProfile | null>(null)
  const [showEdit, setShowEdit] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [payment, setPayment] = useState<{ state: "none" | "checking" | "paid" | "failed"; message?: string }>({ state: "none" })
  const [paidVersion, setPaidVersion] = useState(0)

  useEffect(() => {
    // Coming back from Stripe (success_url or Payment Link redirect): confirm the payment with
    // the server, unlock, and tidy the URL.
    const search = window.location.search
    if (isPaidReturn(search)) {
      const sessionId = new URLSearchParams(search).get("session_id") || ""
      window.history.replaceState(null, "", window.location.pathname)
      setPayment({ state: "checking" })
      verifyPayment(sessionId).then(result => {
        if (result.paid) {
          setPaidUser(true)
          setPaidVersion(v => v + 1)
          setPayment({ state: "paid" })
        } else {
          setPayment({ state: "failed", message: result.message })
        }
      })
    }
    const saved = localStorage.getItem("launchlist_profile")
    if (saved) {
      try { setProfile(withProfileDefaults(JSON.parse(saved))) } catch {}
    }
    setLoaded(true)
  }, [])

  if (!loaded) return <div className="container py-20 text-center">Loading your launch kit...</div>

  if (!profile) {
    return (
      <div className="container py-12 max-w-3xl">
        <h1 className="text-3xl font-bold mb-2">Create your product profile first</h1>
        <p className="text-muted-foreground mb-8">This powers the 1-click magic for all 100+ directories.</p>
        <ProfileForm onSubmit={setProfile} />
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild><Link href="/" aria-label="Back to home"><ArrowLeft className="h-4 w-4" /></Link></Button>
            <h1 className="text-2xl md:text-3xl font-bold">Launch Dashboard: {profile.name}</h1>
          </div>
          <p className="text-muted-foreground mt-1 ml-12">{profile.tagline} • {profile.url}</p>
        </div>
        <div className="flex gap-2 ml-12 md:ml-0">
          <Button variant="outline" size="sm" onClick={() => setShowEdit(!showEdit)}><Settings className="h-4 w-4 mr-2" />{showEdit ? "Close" : "Edit Profile"}</Button>
          <Button size="sm" className="bg-black text-white" asChild><Link href="/pricing">Pricing</Link></Button>
        </div>
      </div>

      {showEdit && (
        <div className="mb-8 max-w-3xl">
          <ProfileForm initial={profile} onSubmit={(p) => { setProfile(p); setShowEdit(false) }} />
        </div>
      )}

      {payment.state === "checking" && (
        <Card className="mb-6" role="status"><CardContent className="p-4 text-sm">Confirming your payment with Stripe...</CardContent></Card>
      )}
      {payment.state === "paid" && (
        <Card className="mb-6 border-green-200 bg-green-50" role="status"><CardContent className="p-4 text-sm"><strong>Payment received.</strong> All directories are unlocked on this browser.</CardContent></Card>
      )}
      {payment.state === "failed" && (
        <Card className="mb-6 border-red-200 bg-red-50" role="alert"><CardContent className="p-4 text-sm"><strong>We could not confirm your payment.</strong> {payment.message} If you were charged, {getContactEmail() ? <>email <a className="underline" href={`mailto:${getContactEmail()}`}>{getContactEmail()}</a></> : "contact us using the support details on your Stripe receipt"} and we will sort it out.</CardContent></Card>
      )}

      <Card className="mb-6 border-dashed"><CardContent className="p-4 flex flex-col md:flex-row gap-4 text-sm"><div className="flex-1"><strong>Pro Tip:</strong> Start with Tier 1 giants. Product Hunt launch = 2000+ visitors if you hit top 5. Then blast Tier 2-4 for SEO backlinks.</div><div className="text-xs text-muted-foreground">💡 1-Click Magic = prefilled via query params. Copy-Paste = perfect block formatted for that site.</div></CardContent></Card>

      <DashboardView key={paidVersion} profile={profile} />
    </div>
  )
}
