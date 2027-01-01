"use client"

import { useCallback, useEffect, useState } from "react"

import { adminApi, ApiError, customerApi, vendorApi } from "@/lib/api"
import type { Role } from "@/lib/types"
import { ErrorState } from "@/components/shared/states"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const STATS_FETCHERS: Record<Role, () => Promise<Record<string, unknown>>> = {
  customer: async () => customerApi.stats() as unknown as Record<string, unknown>,
  vendor: async () => vendorApi.stats() as unknown as Record<string, unknown>,
  admin: async () => adminApi.stats() as unknown as Record<string, unknown>,
}

function labelFor(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase())
}

/** Live headline stats for a role dashboard, straight from the API (no fixtures). */
export function RoleStats({ role }: { role: Role }) {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const load = useCallback(async () => {
    setError(null)
    setStats(null)
    try {
      setStats(await STATS_FETCHERS[role]())
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "We couldn't load your stats. Please try again."
      )
    }
  }, [role])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  if (error) {
    return <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
  }

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    )
  }

  const entries = Object.entries(stats).filter(
    (entry): entry is [string, string | number] =>
      typeof entry[1] === "number" || typeof entry[1] === "string"
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {entries.map(([key, value]) => (
        <Card key={key}>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {labelFor(key)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold tracking-tight">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
