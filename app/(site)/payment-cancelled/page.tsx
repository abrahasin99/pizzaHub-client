import type { Metadata } from "next"
import Link from "next/link"
import { XCircleIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your PizzaHub Premium upgrade was cancelled.",
}

export default function PaymentCancelledPage() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <XCircleIcon className="size-6 text-muted-foreground" />
          </span>
          <CardTitle className="mt-2">Payment cancelled</CardTitle>
          <CardDescription>
            No charge was made and your plan is unchanged. You can upgrade any time from your
            vendor dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/vendor" className={buttonVariants()}>
            Back to vendor dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
