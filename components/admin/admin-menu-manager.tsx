"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { CheckIcon, EyeOffIcon, PizzaIcon, Trash2Icon, XIcon } from "lucide-react"

import { adminApi, ApiError } from "@/lib/api"
import { categoryLabel, MENU_STATUS_META } from "@/lib/constants"
import type { MenuItem, MenuItemStatus } from "@/lib/types"
import { formatDate, formatPrice } from "@/lib/utils"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback
}

export function AdminMenuManager() {
  const [items, setItems] = useState<MenuItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("pending")
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    setItems(null)
    try {
      const res = await adminApi.menu({
        status: statusFilter === "all" ? "" : (statusFilter as MenuItemStatus),
      })
      setItems(res.items)
    } catch (err) {
      setError(errorMessage(err, "We couldn't load menu items."))
    }
  }, [statusFilter])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  async function handleSetStatus(item: MenuItem, status: MenuItemStatus) {
    setBusyId(item._id)
    try {
      await adminApi.setMenuStatus(item._id, status)
      toast.success(
        status === "approved"
          ? `"${item.itemName}" approved — it's now in the public menu`
          : `"${item.itemName}" marked ${MENU_STATUS_META[status]?.label.toLowerCase() ?? status}`
      )
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't update this item."))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!window.confirm(`Delete "${item.itemName}"? This can't be undone.`)) return
    setBusyId(item._id)
    try {
      await adminApi.deleteMenuItem(item._id)
      toast.success("Menu item deleted")
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't delete this item."))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mt-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight">Menu moderation</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Approve vendor items to publish them in the public menu, or reject ones that shouldn&apos;t be listed.
          </p>
        </div>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger aria-label="Filter by status" className="w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="all">All statuses</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : items === null ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={PizzaIcon}
          title="Nothing here"
          message="No menu items match this status."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const meta = MENU_STATUS_META[item.status]
            return (
              <li
                key={item._id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4"
              >
                {item.images[0] ? (
                  // Plain <img>: vendors may paste URLs from any host.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.images[0]}
                    alt=""
                    className="size-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <PizzaIcon className="size-6 text-muted-foreground" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-heading font-semibold">{item.itemName}</p>
                  <p className="text-sm text-muted-foreground">
                    {categoryLabel(item.category)} · {formatPrice(item.price)} · {item.location} ·{" "}
                    {formatDate(item.createdAt)}
                  </p>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${meta?.badgeClass ?? ""}`}
                  >
                    {meta?.label ?? item.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status === "pending" && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId === item._id}
                        onClick={() => void handleSetStatus(item, "approved")}
                      >
                        <CheckIcon /> Approve
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busyId === item._id}
                        onClick={() => void handleSetStatus(item, "rejected")}
                      >
                        <XIcon /> Reject
                      </Button>
                    </>
                  )}
                  {item.status === "approved" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => void handleSetStatus(item, "inactive")}
                    >
                      <EyeOffIcon /> Deactivate
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={busyId === item._id}
                    onClick={() => void handleDelete(item)}
                  >
                    <Trash2Icon /> Delete
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
