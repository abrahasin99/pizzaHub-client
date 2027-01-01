import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RoleStats } from "@/components/dashboard/role-stats"
import { AdminMenuManager } from "@/components/admin/admin-menu-manager"
import { AdminOrders } from "@/components/admin/admin-orders"
import { AdminTransactions } from "@/components/admin/admin-transactions"

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "PizzaHub platform overview for administrators.",
}

export default function AdminDashboardPage() {
  return (
    <DashboardShell
      requiredRole="admin"
      title="Admin dashboard"
      description="Platform-wide counts across users, vendors, menu items, and orders."
    >
      <RoleStats role="admin" />
      <AdminOrders />
      <AdminMenuManager />
      <AdminTransactions />
    </DashboardShell>
  )
}
