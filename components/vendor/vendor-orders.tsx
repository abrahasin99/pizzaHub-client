"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { CheckIcon, InboxIcon, MapPinIcon, XIcon } from "lucide-react"

import { ApiError, orderApi } from "@/lib/api"
import { ORDER_STATUS_META } from "@/lib/constants"
import type { Order } from "@/lib/types"
import { formatDateTime, formatPrice } from "@/lib/utils"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback
}

/** Vendor order inbox: accept/reject pending orders; customers see the outcome on their dashboard. */
export function VendorOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    setOrders(null)
    try {
      const res = await orderApi.forVendor()
      setOrders(res.orders)
    } catch (err) {
      setError(errorMessage(err, "We couldn't load your orders."))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  async function handleSetStatus(order: Order, status: "accepted" | "rejected") {
    setBusyId(order._id)
    try {
      await orderApi.setStatus(order._id, status)
      toast.success(
        status === "accepted"
          ? "Order accepted — the customer can see this in their dashboard"
          : "Order rejected — the customer can see this in their dashboard"
      )
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't update this order."))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mt-12 space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight">Order requests</h2>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          Accept or reject pending orders. The customer sees the outcome in their dashboard.
        </p>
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
        <EmptyState
          icon={InboxIcon}
          title="No orders yet"
          message="When customers order your approved menu items, their requests will appear here."
        />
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
                      {order.customer?.name ?? "Customer"}
                    </span>
                    {order.customer?.email && <> ({order.customer.email})</>}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPinIcon className="size-3.5 shrink-0" />
                    {order.deliveryAddress} · {order.deliveryDate}
                  </p>
                  {order.message && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Note: “{order.message}”
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(order.createdAt)}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
                {order.status === "pending" && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busyId === order._id}
                      onClick={() => void handleSetStatus(order, "accepted")}
                    >
                      <CheckIcon /> Accept
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === order._id}
                      onClick={() => void handleSetStatus(order, "rejected")}
                    >
                      <XIcon /> Reject
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
