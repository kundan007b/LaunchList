"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { Rocket, Mail, User } from "lucide-react"
import Link from "next/link"

export default function AuthPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState<"signin" | "signup" | "magic">("magic")
  const [message, setMessage] = useState("")
  const [user, setUser] = useState<any>(null)
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(false)

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
    setIsSupabaseConfigured(!url.includes("your-project"))
    // Check existing session from localStorage mock
    const mockUser = localStorage.getItem("launchlist_user")
    if (mockUser) setUser(JSON.parse(mockUser))
  }, [])

  const handleMockAuth = (type: string) => {
    const mockUser = { email, id: "mock_" + Date.now(), type }
    localStorage.setItem("launchlist_user", JSON.stringify(mockUser))
    setUser(mockUser)
    setMessage(`Mock ${type} successful - saved to localStorage. In production with Supabase keys, this would use real auth.`)
  }

  const handleSupabaseAuth = async () => {
    if (!isSupabaseConfigured) {
      handleMockAuth(mode)
      return
    }
    try {
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + "/dashboard" } })
        if (error) throw error
        setMessage("Magic link sent! Check your email.")
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setMessage("Signup successful! Check email for confirmation.")
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setMessage("Signed in!")
      }
    } catch (e: any) {
      setMessage(`Error: ${e.message} - falling back to mock`)
      handleMockAuth(mode)
    }
  }

  const handleSignOut = () => {
    localStorage.removeItem("launchlist_user")
    setUser(null)
    setMessage("Signed out (mock)")
    if (isSupabaseConfigured) supabase.auth.signOut()
  }

  return (
    <div className="container py-16 max-w-md">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-black text-white flex items-center justify-center mb-3"><Rocket className="h-6 w-6" /></div>
          <CardTitle>Welcome to LaunchList</CardTitle>
          <CardDescription>{isSupabaseConfigured ? "Supabase auth enabled" : "Mock auth (localStorage) — add Supabase env keys for real auth"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {user ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 p-3 rounded text-sm">
                <p className="font-medium flex items-center gap-2"><User className="h-4 w-4" />Signed in as {user.email}</p>
                <p className="text-xs text-muted-foreground mt-1">ID: {user.id}</p>
              </div>
              <Button className="w-full" asChild><Link href="/dashboard">Go to Dashboard</Link></Button>
              <Button variant="outline" className="w-full" onClick={handleSignOut}>Sign Out</Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <Button size="sm" variant={mode === "magic" ? "default" : "outline"} onClick={() => setMode("magic")} className="flex-1">Magic Link</Button>
                <Button size="sm" variant={mode === "signin" ? "default" : "outline"} onClick={() => setMode("signin")} className="flex-1">Sign In</Button>
                <Button size="sm" variant={mode === "signup" ? "default" : "outline"} onClick={() => setMode("signup")} className="flex-1">Sign Up</Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" />
              </div>

              {mode !== "magic" && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
              )}

              <Button className="w-full bg-black text-white" onClick={handleSupabaseAuth}>
                <Mail className="h-4 w-4 mr-2" />{mode === "magic" ? "Send Magic Link" : mode === "signup" ? "Sign Up" : "Sign In"} {isSupabaseConfigured ? "" : "(Mock)"}
              </Button>

              <p className="text-xs text-center text-muted-foreground">Free tier Supabase is plenty. Handles logins + saving progress cross-device. RLS ensures users only see own data.</p>
            </>
          )}

          {message && <div className="bg-zinc-50 border p-3 rounded text-xs">{message}</div>}

          <div className="pt-4 border-t text-xs text-muted-foreground">
            <p><strong>Mock mode:</strong> No Supabase keys detected, using localStorage mock. To enable real auth:</p>
            <ol className="list-decimal ml-4 mt-1 space-y-1">
              <li>Create Supabase project (free)</li>
              <li>Add NEXT_PUBLIC_SUPABASE_URL and ANON_KEY to .env</li>
              <li>Run supabase/migrations/001_init.sql</li>
              <li>Enable email auth in Supabase dashboard</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
