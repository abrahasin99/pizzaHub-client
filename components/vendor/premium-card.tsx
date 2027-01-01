"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CheckIcon, CrownIcon, Loader2Icon } from "lucide-react"

import { ApiError, paymentApi } from "@/lib/api"
import { PLAN_FEATURES } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * Subscription card on the vendor dashboard: free vendors get the Premium
 * upsell (Stripe Checkout via the server); premium vendors see their status.
 */
export function PremiumCard() {
  const { user, isLoading } = useAuthUser()
  const [redirecting, setRedirecting] = useState(false)

  if (isLoading || !user) {
    return <Skeleton className="mt-8 h-44 w-full" />
  }

  const premium = PLAN_FEATURES.premium

  if (user.subscriptionPlan === "premium") {
    return (
      <Card id="premium" className="mt-8 border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CrownIcon className="size-5 text-primary" />
            Premium active
          </CardTitle>
          <CardDescription>
            Unlimited menu items
            {user.subscriptionExpiresAt
              ? ` · active until ${formatDate(user.subscriptionExpiresAt)}`
              : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {premium.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm">
                <CheckIcon className="size-4 shrink-0 text-primary" />
                {feature}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    )
  }

  async function handleUpgrade() {
    setRedirecting(true)
    try {
      const { url } = await paymentApi.createCheckout()
      if (!url) throw new ApiError("Checkout didn't return a URL. Please try again.", 0)
      window.location.assign(url)
      // Navigating away — keep the spinner until the browser leaves.
    } catch (err) {
      setRedirecting(false)
      toast.error(
        err instanceof ApiError ? err.message : "Couldn't start checkout. Please try again."
      )
    }
  }

  return (
    <Card id="premium" className="mt-8 border-primary/40 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CrownIcon className="size-5 text-primary" />
          Go Premium — {premium.price}
        </CardTitle>
        <CardDescription>
          You&apos;re on the free plan (maximum 3 menu items). Premium removes the limit.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {premium.features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
        <Button onClick={() => void handleUpgrade()} disabled={redirecting}>
          {redirecting && <Loader2Icon className="size-4 animate-spin" />}
          {redirecting ? "Redirecting to Stripe…" : `Upgrade for ${premium.price}`}
        </Button>
      </CardContent>
    </Card>
  )
}
