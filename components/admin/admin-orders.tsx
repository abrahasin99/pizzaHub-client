"use client"

import { useCallback, useEffect, useState } from "react"
import { InboxIcon } from "lucide-react"

import { adminApi, ApiError } from "@/lib/api"
import { ORDER_STATUS_META } from "@/lib/constants"
import type { Order } from "@/lib/types"
import { formatDateTime, formatPrice } from "@/lib/utils"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Admin oversight: every order with who ordered what, from whom. */
export function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const load = useCallback(async () => {
    setError(null)
    setOrders(null)
    try {
      const res = await adminApi.orders()
      setOrders(res.orders)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "We couldn't load orders."
      )
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  return (
    <div className="mt-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight">All orders</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Every order on the platform — customer, item, vendor, and status.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : orders === null ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState icon={InboxIcon} title="No orders yet" message="Orders placed by customers will appear here." />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status]
            return (
              <li
                key={order._id}
                className="flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-heading font-semibold">
                    {order.item?.itemName ?? "Menu item"}
                    {order.item && (
                      <span className="ml-2 text-sm font-normal text-primary">
                        {formatPrice(order.item.price)}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Ordered by{" "}
                    <span className="font-medium text-foreground">
                      {order.customer?.name ?? "Unknown customer"}
                    </span>
                    {order.customer?.email && <> ({order.customer.email})</>}
                    {" "}from{" "}
                    <span className="font-medium text-foreground">
                      {order.vendor?.businessName || order.vendor?.name || "Unknown vendor"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.deliveryAddress} · delivery {order.deliveryDate}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(order.createdAt)}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
