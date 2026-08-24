"use client"
import { useEffect, useState } from "react"
import { ProfileForm } from "@/components/profile-form"
import { DashboardView } from "@/components/dashboard"
import { ProductProfile } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Settings } from "lucide-react"

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProductProfile | null>(null)
  const [showEdit, setShowEdit] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("launchlist_profile")
    if (saved) {
      try { setProfile(JSON.parse(saved)) } catch {}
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
            <Link href="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
            <h1 className="text-2xl md:text-3xl font-bold">Launch Dashboard: {profile.name}</h1>
          </div>
          <p className="text-muted-foreground mt-1 ml-12">{profile.tagline} • {profile.url}</p>
        </div>
        <div className="flex gap-2 ml-12 md:ml-0">
          <Button variant="outline" size="sm" onClick={() => setShowEdit(!showEdit)}><Settings className="h-4 w-4 mr-2" />{showEdit ? "Close" : "Edit Profile"}</Button>
          <Button size="sm" className="bg-black text-white" asChild><Link href="/pricing">Upgrade $69</Link></Button>
        </div>
      </div>

      {showEdit && (
        <div className="mb-8 max-w-3xl">
          <ProfileForm initial={profile} onSubmit={(p) => { setProfile(p); setShowEdit(false) }} />
        </div>
      )}

      <Card className="mb-6 border-dashed"><CardContent className="p-4 flex flex-col md:flex-row gap-4 text-sm"><div className="flex-1"><strong>Pro Tip:</strong> Start with Tier 1 giants. Product Hunt launch = 2000+ visitors if you hit top 5. Then blast Tier 2-4 for SEO backlinks.</div><div className="text-xs text-muted-foreground">💡 1-Click Magic = prefilled via query params. Copy-Paste = perfect block formatted for that site.</div></CardContent></Card>

      <DashboardView profile={profile} />
    </div>
  )
}
