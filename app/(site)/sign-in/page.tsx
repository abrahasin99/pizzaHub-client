import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to PizzaHub to order pizza or manage your store.",
}

export default function SignInPage() {
  return <AuthCard mode="sign-in" />
}
