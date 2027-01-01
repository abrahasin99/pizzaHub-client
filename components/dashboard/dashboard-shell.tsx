"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"

import { homeForRole } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import type { Role } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"

interface DashboardShellProps {
  requiredRole: Role
  title: string
  description: string
  children: React.ReactNode
}

/**
 * Auth guard + header shared by the role dashboards (/customer, /vendor, /admin).
 * Signed-out visitors go to /sign-in (returning here afterwards), and users
 * with a different role are sent to their own dashboard.
 */
export function DashboardShell({ requiredRole, title, description, children }: DashboardShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isLoading } = useAuthUser()

  useEffect(() => {
    if (isLoading) return
    if (!user) {
      const redirect = pathname ? `?redirect=${encodeURIComponent(pathname)}` : ""
      router.replace(`/sign-in${redirect}`)
    } else if (user.role !== requiredRole) {
      router.replace(homeForRole(user.role))
    }
  }, [isLoading, user, requiredRole, pathname, router])

  if (isLoading || !user || user.role !== requiredRole) {
    return (
      <section className="site-container py-10 lg:py-14">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      </section>
    )
  }

  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="site-container py-10 lg:py-14">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">{description}</p>
        </div>
      </header>
      <section className="site-container py-8 lg:py-10">{children}</section>
    </>
  )
}
