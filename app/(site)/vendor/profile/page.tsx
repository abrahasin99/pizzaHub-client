import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ProfileSettings } from "@/components/profile/profile-settings"

export const metadata: Metadata = {
  title: "Profile settings",
  description: "Update your PizzaHub vendor profile details.",
}

export default function VendorProfilePage() {
  return (
    <DashboardShell
      requiredRole="vendor"
      title="Profile settings"
      description="Update your vendor profile — your business name shows on your menu items."
    >
      <ProfileSettings />
    </DashboardShell>
  )
}
