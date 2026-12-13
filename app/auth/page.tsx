"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabase, isSupabaseConfigured as supabaseIsConfigured } from "@/lib/supabase"
import { Rocket, Mail, User } from "lucide-react"
import Link from "next/link"

export default function AuthPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState<"signin" | "signup" | "magic">("magic")
  const [message, setMessage] = useState("")
  const [user, setUser] = useState<any>(null)
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const configured = supabaseIsConfigured()
    setIsSupabaseConfigured(configured)
    if (configured) {
      getSupabase()
        .then(supabase => supabase.auth.getSession())
        .then(({ data }) => {
          if (data.session?.user) setUser({ email: data.session.user.email, id: data.session.user.id })
        })
        .catch(() => setMessage("Could not reach the login service. Please try again later."))
    } else {
      // Local mode: the "account" lives in this browser only
      const mockUser = localStorage.getItem("launchlist_user")
      if (mockUser) {
        try { setUser(JSON.parse(mockUser)) } catch { localStorage.removeItem("launchlist_user") }
      }
    }
  }, [])

  const handleMockAuth = (type: string) => {
    const mockUser = { email, id: "local_" + Date.now(), type }
    localStorage.setItem("launchlist_user", JSON.stringify(mockUser))
    setUser(mockUser)
    setMessage("Signed in on this browser only (local mode).")
  }

  const handleSupabaseAuth = async () => {
    setMessage("")
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setMessage("Enter a valid email address.")
      return
    }
    if (mode !== "magic" && password.length < 6) {
      setMessage("Password must be at least 6 characters.")
      return
    }
    if (!isSupabaseConfigured) {
      handleMockAuth(mode)
      return
    }
    setBusy(true)
    try {
      const supabase = await getSupabase()
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + "/dashboard" } })
        if (error) throw error
        setMessage("Magic link sent! Check your email.")
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setMessage("Signup successful! Check email for confirmation.")
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setUser({ email: data.user?.email, id: data.user?.id })
        setMessage("Signed in!")
      }
    } catch (e: any) {
      // Never fall back to a fake sign-in when real auth is set up: show the real error.
      setMessage(`Could not sign in: ${e?.message || "unknown error"}`)
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    localStorage.removeItem("launchlist_user")
    if (isSupabaseConfigured) {
      try { await (await getSupabase()).auth.signOut() } catch {}
    }
    setUser(null)
    setMessage("Signed out.")
  }

  return (
    <div className="container py-16 max-w-md">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-black text-white flex items-center justify-center mb-3"><Rocket className="h-6 w-6" /></div>
          <CardTitle>Welcome to LaunchList</CardTitle>
          <CardDescription>{isSupabaseConfigured ? "Sign in to your LaunchList account. Your profile and progress stay saved in this browser." : "Local mode: your account is kept in this browser only."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {user ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 p-3 rounded text-sm">
                <p className="font-medium flex items-center gap-2"><User className="h-4 w-4" />Signed in as {user.email}</p>
              </div>
              <Button className="w-full" asChild><Link href="/dashboard">Go to Dashboard</Link></Button>
              <Button variant="outline" className="w-full" onClick={handleSignOut}>Sign Out</Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2" role="group" aria-label="How do you want to sign in?">
                <Button type="button" size="sm" aria-pressed={mode === "magic"} variant={mode === "magic" ? "default" : "outline"} onClick={() => setMode("magic")} className="flex-1">Magic Link</Button>
                <Button type="button" size="sm" aria-pressed={mode === "signin"} variant={mode === "signin" ? "default" : "outline"} onClick={() => setMode("signin")} className="flex-1">Sign In</Button>
                <Button type="button" size="sm" aria-pressed={mode === "signup"} variant={mode === "signup" ? "default" : "outline"} onClick={() => setMode("signup")} className="flex-1">Sign Up</Button>
              </div>

              <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); handleSupabaseAuth() }}>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" />
              </div>

              {mode !== "magic" && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
              )}

              <Button type="submit" className="w-full bg-black text-white" disabled={busy}>
                <Mail className="h-4 w-4 mr-2" />{busy ? "Please wait..." : mode === "magic" ? "Send Magic Link" : mode === "signup" ? "Sign Up" : "Sign In"}
              </Button>
              </form>
            </>
          )}

          {message && <div role="status" className="bg-zinc-50 border p-3 rounded text-xs">{message}</div>}

          {!isSupabaseConfigured && <div className="pt-4 border-t text-xs text-muted-foreground">
            <p><strong>For the site owner:</strong> real accounts are off because Supabase keys are not set. To turn them on:</p>
            <ol className="list-decimal ml-4 mt-1 space-y-1">
              <li>Create Supabase project (free)</li>
              <li>Add NEXT_PUBLIC_SUPABASE_URL and ANON_KEY to .env</li>
              <li>Run supabase/migrations/001_init.sql</li>
              <li>Enable email auth in Supabase dashboard</li>
            </ol>
          </div>}
        </CardContent>
      </Card>
    </div>
  )
}
