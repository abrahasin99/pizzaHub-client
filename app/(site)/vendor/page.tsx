import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RoleStats } from "@/components/dashboard/role-stats"
import { PremiumCard } from "@/components/vendor/premium-card"
import { VendorOrders } from "@/components/vendor/vendor-orders"
import { VendorMenuManager } from "@/components/vendor/vendor-menu-manager"

export const metadata: Metadata = {
  title: "Vendor dashboard",
  description: "Manage your PizzaHub store, menu items, and orders.",
}

export default function VendorDashboardPage() {
  return (
    <DashboardShell
      requiredRole="vendor"
      title="Vendor dashboard"
      description="Your menu items, pending orders, and subscription at a glance."
    >
      <RoleStats role="vendor" />
      <PremiumCard />
      <VendorOrders />
      <VendorMenuManager />
    </DashboardShell>
  )
}
