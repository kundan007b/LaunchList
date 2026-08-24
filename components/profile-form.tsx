"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ProductProfile } from "@/lib/utils"
import { Rocket, Save, Wand2 } from "lucide-react"

const defaultProfile: ProductProfile = {
  name: "LaunchList",
  url: "https://launchlist.com",
  tagline: "Auto-submit your startup to 100+ directories in 1 click",
  description: "LaunchList helps indie hackers and SaaS founders save 20+ hours by auto-filling submissions to 100+ startup directories. Get 100 backlinks and 5000 visitors in one click. One-time $69 payment.",
  logo: "https://launchlist.com/logo.png",
  twitter: "@launchlist",
  launchDate: new Date().toISOString().split('T')[0],
  categories: "SaaS, AI, Productivity, Marketing",
  longDescription: "Manually submitting your startup to Product Hunt, BetaList, Hacker News and 97 other directories takes 20+ boring hours. LaunchList is a Smart Submission Engine that pre-fills forms using query parameters, gives you copy-paste blocks perfectly formatted for each site, and tracks your progress. Built for indie hackers who want backlinks and traffic without the busywork.",
  pricing: "Free trial, $69 lifetime",
}

interface Props {
  onSubmit: (profile: ProductProfile) => void;
  initial?: ProductProfile | null;
}

export function ProfileForm({ onSubmit, initial }: Props) {
  const [profile, setProfile] = useState<ProductProfile>(initial || defaultProfile)
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    if (initial) setProfile(initial)
    else {
      const saved = localStorage.getItem("launchlist_profile")
      if (saved) {
        try { setProfile(JSON.parse(saved)) } catch {}
      }
    }
  }, [initial])

  const handleChange = (field: keyof ProductProfile, value: string) => {
    setProfile(p => ({ ...p, [field]: value }))
  }

  const handleSave = () => {
    localStorage.setItem("launchlist_profile", JSON.stringify(profile))
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 2000)
    onSubmit(profile)
  }

  const fillExample = () => setProfile(defaultProfile)

  return (
    <Card className="shadow-lg border-2">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl"><Rocket className="h-6 w-6" /> Your Product Profile</CardTitle>
            <CardDescription>Fill once, submit everywhere. This powers all 100+ pre-filled links.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fillExample}><Wand2 className="h-4 w-4 mr-2" />Example</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input id="name" value={profile.name} onChange={e => handleChange("name", e.target.value)} placeholder="LaunchList" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">Website URL *</Label>
            <Input id="url" value={profile.url} onChange={e => handleChange("url", e.target.value)} placeholder="https://yourdomain.com" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tagline">Tagline (10 words max) *</Label>
          <Input id="tagline" value={profile.tagline} onChange={e => handleChange("tagline", e.target.value)} placeholder="The fastest way to launch your startup" maxLength={80} />
          <p className="text-xs text-muted-foreground">{profile.tagline.length}/80 characters</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Short Description (for directories) *</Label>
          <Textarea id="description" value={profile.description} onChange={e => handleChange("description", e.target.value)} placeholder="What does your product do?" rows={3} maxLength={300} />
          <p className="text-xs text-muted-foreground">{profile.description.length}/300 - used for 1-click prefill magic</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="longDescription">Long Description (for Product Hunt, IndieHackers)</Label>
          <Textarea id="longDescription" value={profile.longDescription} onChange={e => handleChange("longDescription", e.target.value)} rows={5} placeholder="Tell your story..." />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="logo">Logo URL</Label>
            <Input id="logo" value={profile.logo} onChange={e => handleChange("logo", e.target.value)} placeholder="https://.../logo.png" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="twitter">Founder Twitter</Label>
            <Input id="twitter" value={profile.twitter} onChange={e => handleChange("twitter", e.target.value)} placeholder="@yourhandle" />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="launchDate">Launch Date</Label>
            <Input id="launchDate" type="date" value={profile.launchDate} onChange={e => handleChange("launchDate", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="categories">Categories (comma separated)</Label>
            <Input id="categories" value={profile.categories} onChange={e => handleChange("categories", e.target.value)} placeholder="SaaS, AI, Productivity" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pricing">Pricing Model</Label>
          <Input id="pricing" value={profile.pricing} onChange={e => handleChange("pricing", e.target.value)} placeholder="Free, $29/mo, $69 lifetime" />
        </div>

        <div className="flex gap-3 pt-2">
          <Button onClick={handleSave} className="flex-1 bg-black text-white hover:bg-black/90 h-12 text-base">
            <Save className="mr-2 h-5 w-5" />{isSaved ? "Saved! ✓" : "Save & Generate 100+ Links"}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">Saved locally in your browser. No account needed for demo. Supabase sync ready.</p>
      </CardContent>
    </Card>
  )
}
