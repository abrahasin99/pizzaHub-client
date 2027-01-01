import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RoleStats } from "@/components/dashboard/role-stats"
import { CustomerOrders } from "@/components/customer/customer-orders"

export const metadata: Metadata = {
  title: "Your dashboard",
  description: "Track your PizzaHub orders at a glance.",
}

export default function CustomerDashboardPage() {
  return (
    <DashboardShell
      requiredRole="customer"
      title="Your dashboard"
      description="Track your orders at a glance — browse the menu whenever you're ready for the next one."
    >
      <RoleStats role="customer" />
      <CustomerOrders />
    </DashboardShell>
  )
}
