import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2Icon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Your PizzaHub Premium upgrade payment was received.",
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2Icon className="size-6 text-primary" />
          </span>
          <CardTitle className="mt-2">Payment successful</CardTitle>
          <CardDescription>
            Thanks for upgrading! Premium activates as soon as Stripe confirms the payment — if
            your dashboard still shows Free, wait a few seconds and refresh.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/vendor" className={buttonVariants()}>
            Go to your vendor dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
