import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"

export const metadata: Metadata = {
  title: "Create account",
  description: "Join PizzaHub as a customer to order, or as a vendor to sell.",
}

export default function SignUpPage() {
  return <AuthCard mode="sign-up" />
}
