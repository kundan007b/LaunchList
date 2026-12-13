"use client"
// Small interactive pieces of the (server-rendered) home page.
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProfileForm } from "@/components/profile-form"
import { Button } from "@/components/ui/button"
import { ProductProfile, loadSavedProfile } from "@/lib/utils"
import { ArrowRight, Rocket } from "lucide-react"

function useSavedProfile() {
  const [profile, setProfile] = useState<ProductProfile | null>(null)
  useEffect(() => { setProfile(loadSavedProfile()) }, [])
  return [profile, setProfile] as const
}

/** Shown at the top of the home page to people who already saved a profile. */
export function WelcomeBack() {
  const [profile] = useSavedProfile()
  if (!profile) return null
  return (
    <div className="mb-6 mx-auto max-w-xl rounded-lg border bg-white px-4 py-3 text-sm flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
      <span>Welcome back! Your links for <strong>{profile.name}</strong> are ready.</span>
      <Button asChild size="sm" className="bg-black text-white hover:bg-black/90">
        <Link href="/dashboard">Open my dashboard <ArrowRight className="ml-1 h-4 w-4" /></Link>
      </Button>
    </div>
  )
}

/** The profile form on the home page. Saving it takes the user straight to their dashboard. */
export function HomeProfileSection({ totalDirectories }: { totalDirectories: number }) {
  const [profile, setProfile] = useSavedProfile()
  const router = useRouter()
  return (
    <>
      <ProfileForm onSubmit={(p) => { setProfile(p); router.push("/dashboard?welcome=1") }} initial={profile} />
      {profile && (
        <div className="mt-6 text-center">
          <Button asChild size="lg" className="bg-black text-white hover:bg-black/90"><Link href="/dashboard"><Rocket className="mr-2 h-5 w-5" />Go to Dashboard ({totalDirectories} links ready)</Link></Button>
        </div>
      )}
    </>
  )
}
