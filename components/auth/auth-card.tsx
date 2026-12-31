"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2Icon } from "lucide-react"

import { clearJwtCache } from "@/lib/api"
import { signIn, signUp } from "@/lib/auth-client"
import { homeForRole } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import type { Role } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="currentColor"
        d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.4-1.64 4.1-5.27 4.1-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.79 3.9 14.68 3 12.18 3 7.03 3 2.86 7.17 2.86 12.32s4.17 9.32 9.32 9.32c5.38 0 8.95-3.78 8.95-9.11 0-.61-.07-1.07-.16-1.43Z"
      />
    </svg>
  )
}

interface AuthPanelProps {
  mode: "sign-in" | "sign-up"
}

function AuthPanelInner({ mode }: AuthPanelProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isSignIn = mode === "sign-in"

  const redirectTarget = searchParams.get("redirect")
  const { user, isLoading: sessionLoading } = useAuthUser()

  // Already signed in? Don't show the form — go where this role belongs
  useEffect(() => {
    if (!sessionLoading && user) {
      router.replace(safeRedirect(homeForRole(user.role)))
    }
    // safeRedirect is stable enough for this navigation-once behavior
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionLoading, user, router])

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("customer")
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  function safeRedirect(path: string): string {
    // Only allow same-site redirects — never external URLs
    if (redirectTarget && redirectTarget.startsWith("/") && !redirectTarget.startsWith("//")) {
      return redirectTarget
    }
    return path
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isSignIn && name.trim().length < 2) {
      toast.error("Please enter your full name.")
      return
    }
    if (!email.includes("@")) {
      toast.error("Please enter a valid email address.")
      return
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.")
      return
    }

    setSubmitting(true)
    try {
      const result = isSignIn
        ? await signIn.email({ email, password })
        : await signUp.email({ email, password, name: name.trim(), role })

      if (result.error) {
        toast.error(result.error.message ?? "Authentication failed. Please try again.")
        return
      }

      clearJwtCache()

      if (isSignIn) {
        toast.success("Welcome back!")
        // Session may not reflect extra fields instantly — role home is a safe default
        router.push(safeRedirect(homeForRole(null)))
        router.refresh()
        return
      }

      // Sign-up: Better Auth may require email verification
      const needsVerification = Boolean(
        (result.data as { user?: { emailVerified?: boolean } } | undefined)?.user &&
          (result.data as { user: { emailVerified?: boolean } }).user.emailVerified === false
      )
      if (needsVerification) {
        toast.success("Account created", {
          description: "Check your inbox to verify your email, then sign in.",
        })
        router.push(`/sign-in${redirectTarget ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`)
        return
      }

      toast.success("Account created", { description: "Welcome to PizzaHub!" })
      router.push(safeRedirect(homeForRole(role)))
      router.refresh()
    } catch {
      toast.error("We couldn't reach the server. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: safeRedirect("/"),
      })
      if (error) {
        toast.error(error.message ?? "Google sign-in failed. Please try again.")
        setGoogleLoading(false)
      }
      // On success the browser navigates away — no need to reset
    } catch {
      toast.error("We couldn't reach the server. Please try again.")
      setGoogleLoading(false)
    }
  }

  // Don't flash the form while the session resolves or if already signed in
  if (sessionLoading) {
    return <AuthPanelFallback />
  }
  if (user) {
    return (
      <div className="flex min-h-svh items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">Redirecting to your dashboard…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {isSignIn ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isSignIn
              ? "Sign in to order, track deliveries, or manage your store."
              : "Join as a customer to order, or as a vendor to sell."}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogle}
            disabled={googleLoading || submitting}
          >
            {googleLoading ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>

          <div className="my-5 flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">or</span>
            <Separator className="flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isSignIn && (
              <div className="space-y-1.5">
                <Label htmlFor="auth-name">Full name</Label>
                <Input
                  id="auth-name"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="auth-email">Email</Label>
              <Input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                autoComplete={isSignIn ? "current-password" : "new-password"}
                placeholder={isSignIn ? "Your password" : "At least 8 characters"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!isSignIn && (
              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium">I want to</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    aria-pressed={role === "customer"}
                    className={
                      role === "customer"
                        ? "rounded-lg border-2 border-primary bg-primary/5 px-3 py-3 text-center transition-colors"
                        : "rounded-lg border-2 border-border px-3 py-3 text-center transition-colors hover:border-primary/40"
                    }
                  >
                    <span className="block text-sm font-semibold">Order pizza</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      As a customer
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("vendor")}
                    aria-pressed={role === "vendor"}
                    className={
                      role === "vendor"
                        ? "rounded-lg border-2 border-primary bg-primary/5 px-3 py-3 text-center transition-colors"
                        : "rounded-lg border-2 border-border px-3 py-3 text-center transition-colors hover:border-primary/40"
                    }
                  >
                    <span className="block text-sm font-semibold">Sell pizza</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      As a vendor
                    </span>
                  </button>
                </div>
              </fieldset>
            )}

            <Button type="submit" className="w-full" disabled={submitting || googleLoading}>
              {submitting && <Loader2Icon className="size-4 animate-spin" />}
              {isSignIn ? "Sign in" : "Create account"}
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isSignIn ? (
            <>
              New to PizzaHub?{" "}
              <Link
                href={`/sign-up${redirectTarget ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`}
                className="font-semibold text-primary hover:underline"
              >
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                href={`/sign-in${redirectTarget ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`}
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

function AuthPanelFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <Skeleton className="mx-auto h-8 w-56" />
        <Skeleton className="mx-auto h-4 w-72" />
        <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  )
}

export function AuthCard({ mode }: AuthPanelProps) {
  return (
    <Suspense fallback={<AuthPanelFallback />}>
      <AuthPanelInner mode={mode} />
    </Suspense>
  )
}
