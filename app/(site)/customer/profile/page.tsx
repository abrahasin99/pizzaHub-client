import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ProfileSettings } from "@/components/profile/profile-settings"

export const metadata: Metadata = {
  title: "Profile settings",
  description: "Update your PizzaHub profile details.",
}

export default function CustomerProfilePage() {
  return (
    <DashboardShell
      requiredRole="customer"
      title="Profile settings"
      description="Update how your name and photo appear on PizzaHub."
    >
      <ProfileSettings />
    </DashboardShell>
  )
}
