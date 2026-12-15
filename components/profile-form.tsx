"use client"
import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ProductProfile, isValidUrl, normalizeUrl, generateAIDescriptions, withProfileDefaults } from "@/lib/utils"
import { Rocket, Save, Wand2, Upload, Sparkles, AlertCircle } from "lucide-react"

// Sample data for the "Example" button only. New users start with an empty form.
const exampleProfile: ProductProfile = {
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
  const [profile, setProfile] = useState<ProductProfile>(withProfileDefaults(initial))
  const [isSaved, setIsSaved] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (initial) {
      setProfile(withProfileDefaults(initial))
      if (initial.logo) setLogoPreview(initial.logo)
    } else {
      const saved = localStorage.getItem("launchlist_profile")
      if (saved) {
        try { 
          const parsed = withProfileDefaults(JSON.parse(saved))
          setProfile(parsed)
          if (parsed.logo) setLogoPreview(parsed.logo)
        } catch {}
      }
    }
  }, [initial])

  const handleChange = (field: keyof ProductProfile, value: string) => {
    setProfile(p => ({ ...p, [field]: value }))
    if (errors[field]) setErrors(e => { const n = {...e}; delete n[field]; return n })
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, logo: "File too large, max 2MB" }))
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setLogoPreview(dataUrl)
      handleChange("logo", dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const handleGenerateAI = () => {
    if (!profile.name.trim()) {
      setErrors(e => ({ ...e, name: "Add your product name first, then press Draft text" }))
      return
    }
    const gen = generateAIDescriptions(profile.name, profile.url || "example.com", profile.categories)
    setProfile(p => ({ ...p, tagline: gen.tagline, description: gen.short, longDescription: gen.long }))
    setErrors(e => { const n = { ...e }; delete n.tagline; delete n.description; return n })
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!profile.name.trim()) newErrors.name = "Product name required"
    if (!profile.url.trim()) newErrors.url = "URL required"
    else if (!isValidUrl(profile.url)) newErrors.url = "Enter valid URL (e.g. launchlist.com or https://...)"
    if (!profile.tagline.trim()) newErrors.tagline = "Tagline required"
    if (!profile.description.trim()) newErrors.description = "Short description required"
    else if (profile.description.trim().length < 20) newErrors.description = "Description too short, at least 20 characters"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (!validate()) {
      document.getElementById("profile-form-top")?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    const normalized = { ...profile, url: normalizeUrl(profile.url) }
    localStorage.setItem("launchlist_profile", JSON.stringify(normalized))
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 2000)
    onSubmit(normalized)
  }

  const fillExample = () => {
    setProfile(exampleProfile)
    setLogoPreview(exampleProfile.logo)
    setErrors({})
  }

  return (
    <Card id="profile-form-top" className="shadow-lg border-2 scroll-mt-20">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl"><Rocket className="h-6 w-6" /> Your Product Profile</CardTitle>
            <CardDescription>Fill this once and every directory link is pre-filled for you. Only the fields marked * are required. Saved in this browser when you press Save.</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleGenerateAI} title="Fill tagline and descriptions with editable starter text"><Sparkles className="h-4 w-4 mr-2" />Draft text</Button>
            <Button variant="outline" size="sm" onClick={fillExample}><Wand2 className="h-4 w-4 mr-2" />See example</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input id="name" autoComplete="organization" value={profile.name} onChange={e => handleChange("name", e.target.value)} placeholder="Acme Analytics" aria-invalid={!!errors.name} className={errors.name ? "border-red-500" : ""} />
            {errors.name && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">Website URL *</Label>
            <Input id="url" type="url" inputMode="url" autoComplete="url" value={profile.url} onChange={e => handleChange("url", e.target.value)} placeholder="https://yourdomain.com" aria-invalid={!!errors.url} className={errors.url ? "border-red-500" : ""} onBlur={e => { if(isValidUrl(e.target.value)) handleChange("url", normalizeUrl(e.target.value)) }} />
            {errors.url ? <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.url}</p> : <p className="text-xs text-muted-foreground">Auto-normalizes to https://</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tagline">Tagline (10 words max) *</Label>
          <Input id="tagline" value={profile.tagline} onChange={e => handleChange("tagline", e.target.value)} placeholder="The fastest way to launch your startup" maxLength={80} aria-invalid={!!errors.tagline} className={errors.tagline ? "border-red-500" : ""} />
          <p className="text-xs text-muted-foreground">{profile.tagline.length}/80 characters {errors.tagline && <span className="text-red-500">- {errors.tagline}</span>}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Short Description (for directories) *</Label>
          <Textarea id="description" value={profile.description} onChange={e => handleChange("description", e.target.value)} placeholder="What does your product do?" rows={3} maxLength={300} aria-invalid={!!errors.description} className={errors.description ? "border-red-500" : ""} />
          <p className="text-xs text-muted-foreground">{profile.description.length}/300 - used for 1-click prefill magic {errors.description && <span className="text-red-500">- {errors.description}</span>}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="longDescription">Long Description (for Product Hunt, IndieHackers)</Label>
          <Textarea id="longDescription" value={profile.longDescription} onChange={e => handleChange("longDescription", e.target.value)} rows={5} placeholder="Tell your story..." />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="logo">Logo</Label>
            <div className="flex gap-3 items-start">
              <div className="h-16 w-16 rounded-lg border bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
                {logoPreview ? <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" onError={() => setLogoPreview(null)} /> : <Upload className="h-6 w-6 text-muted-foreground" />}
              </div>
              <div className="flex-1 space-y-2">
                <Input id="logo" value={profile.logo} onChange={e => { handleChange("logo", e.target.value); setLogoPreview(e.target.value) }} placeholder="https://.../logo.png" />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-3 w-3 mr-1" />Upload (max 2MB)</Button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Upload logo image" tabIndex={-1} onChange={handleFileUpload} />
                </div>
                {errors.logo && <p className="text-xs text-red-500">{errors.logo}</p>}
                <p className="text-xs text-muted-foreground">URL or upload. Stored as data URL if uploaded (local only).</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="twitter">Founder Twitter</Label>
              <Input id="twitter" value={profile.twitter} onChange={e => handleChange("twitter", e.target.value)} placeholder="@yourhandle" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pricing">Pricing Model</Label>
              <Input id="pricing" value={profile.pricing} onChange={e => handleChange("pricing", e.target.value)} placeholder="Free, $29/mo, $69 lifetime" />
            </div>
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

        <div className="flex gap-3 pt-2">
          <Button onClick={handleSave} className="flex-1 bg-black text-white hover:bg-black/90 h-12 text-base">
            <Save className="mr-2 h-5 w-5" />{isSaved ? "Saved! ✓" : "Save & Generate My Links"}
          </Button>
        </div>

        {Object.keys(errors).length > 0 && <p role="alert" className="text-sm text-center text-red-500 flex items-center justify-center gap-1"><AlertCircle className="h-4 w-4" />Please fix the highlighted fields above.</p>}
        <p className="text-xs text-center text-muted-foreground">Saved in this browser only. Clearing your browser data removes it, so use Export on the dashboard to keep a backup.</p>
      </CardContent>
    </Card>
  )
}
