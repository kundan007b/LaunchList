"use client"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { DashboardView } from "@/components/dashboard"
import { ProductProfile, isPaidReturn, isPaidUser, setPaidUser, loadSavedProfile } from "@/lib/utils"
import { verifyPayment } from "@/lib/stripe"
import { getContactEmail } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Settings, X } from "lucide-react"
import { totalDirectories } from "@/lib/directories"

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
  const [paid, setPaid] = useState(false)
  const [banner, setBanner] = useState("")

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
          setPaid(true)
          setPaidVersion(v => v + 1)
          setPayment({ state: "paid" })
        } else {
          setPayment({ state: "failed", message: result.message })
        }
      })
    }
    // Arriving from the home page right after saving the profile.
    if (new URLSearchParams(search).get("welcome") === "1") {
      setBanner("Profile saved. Your links are ready below: start with Next up, or with Tier 1.")
      window.history.replaceState(null, "", window.location.pathname)
    }
    setProfile(loadSavedProfile())
    setPaid(isPaidUser())
    setLoaded(true)
  }, [])

  const openEditor = () => {
    setShowEdit(true)
    setTimeout(() => document.getElementById("profile-editor")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
  }

  if (!loaded) return <div className="container py-20 text-center" role="status">Loading your launch kit...</div>

  if (!profile) {
    return (
      <div className="container py-12 max-w-3xl">
        <p className="text-sm font-medium text-muted-foreground">Step 1 of 2</p>
        <h1 className="text-3xl font-bold mb-2">Create your product profile</h1>
        <p className="text-muted-foreground mb-8">Fill it once and LaunchList pre-fills your details for all {totalDirectories} directories. It takes about 2 minutes and stays in this browser. Step 2 is your dashboard of links.</p>
        <ProfileForm onSubmit={p => { setProfile(p); setBanner("Profile saved. Your links are ready below: start with Next up, or with Tier 1.") }} />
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
          <p className="text-muted-foreground mt-1 ml-12 break-words">{profile.tagline} • {profile.url}</p>
        </div>
        <div className="flex gap-2 ml-12 md:ml-0">
          <Button variant="outline" size="sm" aria-expanded={showEdit} aria-controls="profile-editor" onClick={() => showEdit ? setShowEdit(false) : openEditor()}><Settings className="h-4 w-4 mr-2" aria-hidden="true" />{showEdit ? "Close editor" : "Edit profile"}</Button>
          {!paid && <Button size="sm" className="bg-black text-white" asChild><Link href="/pricing">Pricing</Link></Button>}
        </div>
      </div>

      {banner && (
        <div role="status" className="mb-6 flex justify-between items-center gap-3 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner("")} aria-label="Dismiss" className="rounded p-1 -m-1 hover:bg-green-100"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
      )}

      {showEdit && (
        <div id="profile-editor" className="mb-8 max-w-3xl scroll-mt-20">
          <ProfileForm initial={profile} onSubmit={(p) => { setProfile(p); setShowEdit(false); setBanner("Profile updated. Every link now uses your new details.") }} />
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

      <DashboardView key={paidVersion} profile={profile} onProfileChange={p => { setProfile(p); setShowEdit(false) }} />
    </div>
  )
}
