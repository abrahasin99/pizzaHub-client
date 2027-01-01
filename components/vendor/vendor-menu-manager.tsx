"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { EyeIcon, EyeOffIcon, PencilIcon, PizzaIcon, Trash2Icon } from "lucide-react"

import { ApiError, vendorApi } from "@/lib/api"
import { CATEGORIES, MENU_STATUS_META, PLAN_LIMITS } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import type { MenuItem, MenuItemInput } from "@/lib/types"
import { formatPrice } from "@/lib/utils"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback
}

function parseImages(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((url) => url.trim())
    .filter(Boolean)
}

export function VendorMenuManager() {
  const { user } = useAuthUser()
  const [items, setItems] = useState<MenuItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Form state (create mode when editingId is null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [itemName, setItemName] = useState("")
  const [category, setCategory] = useState<string>(CATEGORIES[0].slug)
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [location, setLocation] = useState("")
  const [imagesText, setImagesText] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setError(null)
    setItems(null)
    try {
      const res = await vendorApi.menu()
      setItems(res.items)
    } catch (err) {
      setError(errorMessage(err, "We couldn't load your menu items."))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  function resetForm() {
    setEditingId(null)
    setItemName("")
    setCategory(CATEGORIES[0].slug)
    setDescription("")
    setPrice("")
    setLocation("")
    setImagesText("")
  }

  function startEdit(item: MenuItem) {
    setEditingId(item._id)
    setItemName(item.itemName)
    setCategory(item.category)
    setDescription(item.description ?? "")
    setPrice(String(item.price))
    setLocation(item.location)
    setImagesText(item.images.join("\n"))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const priceValue = Number(price)
    if (!itemName.trim() || !location.trim()) {
      toast.error("Please enter a name and location.")
      return
    }
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      toast.error("Please enter a valid price.")
      return
    }

    const input: MenuItemInput = {
      itemName: itemName.trim(),
      category,
      description: description.trim(),
      price: priceValue,
      location: location.trim(),
      images: parseImages(imagesText),
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await vendorApi.updateItem(editingId, input)
        toast.success("Menu item updated")
      } else {
        await vendorApi.createItem(input)
        toast.success("Menu item created", {
          description: "It's pending admin approval before it appears in the public menu.",
        })
      }
      resetForm()
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save this item. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(item: MenuItem) {
    const nextStatus = item.status === "inactive" ? "approved" : "inactive"
    setBusyId(item._id)
    try {
      await vendorApi.setStatus(item._id, nextStatus)
      toast.success(nextStatus === "approved" ? "Item is now visible" : "Item hidden from the public menu")
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't update visibility."))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!window.confirm(`Delete "${item.itemName}"? This can't be undone.`)) return
    setBusyId(item._id)
    try {
      await vendorApi.deleteItem(item._id)
      toast.success("Menu item deleted")
      if (editingId === item._id) resetForm()
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't delete this item."))
    } finally {
      setBusyId(null)
    }
  }

  const isFree = user?.subscriptionPlan !== "premium"
  const maxItems = PLAN_LIMITS.free.maxActiveItems
  const pendingCount = items?.filter((i) => i.status === "pending").length ?? 0
  const liveCount = items?.filter((i) => i.status === "approved").length ?? 0
  const reservedSlots = liveCount + pendingCount
  const atLimit = isFree && items !== null && reservedSlots >= maxItems && !editingId

  return (
    <div className="mt-12 space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight">Your menu items</h2>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          New items start as pending — once an admin approves one, it shows up for every customer
          in the public menu.
        </p>
        {user && isFree && items !== null && (
          <div className="mt-3 max-w-xl">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              <span className="font-semibold text-foreground">
                {reservedSlots} of {maxItems}
              </span>{" "}
              free items used ({liveCount} live, {pendingCount} pending)
              {atLimit && (
                <>
                  {" "}—{" "}
                  <a href="#premium" className="font-semibold text-primary hover:underline">
                    upgrade to Premium
                  </a>{" "}
                  for unlimited items
                </>
              )}
            </p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(100, (reservedSlots / maxItems) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Edit menu item" : "Add a menu item"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="vm-name">Item name</Label>
              <Input
                id="vm-name"
                required
                placeholder="Margherita"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vm-location">Location</Label>
              <Input
                id="vm-location"
                required
                placeholder="Dhaka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(v)}>
                <SelectTrigger aria-label="Category" className="w-full">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vm-price">Price (USD)</Label>
              <Input
                id="vm-price"
                required
                inputMode="decimal"
                placeholder="9.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="vm-description">Description</Label>
              <Textarea
                id="vm-description"
                rows={3}
                placeholder="San Marzano tomatoes, fior di latte, basil…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="vm-images">Image URLs (one per line)</Label>
              <Textarea
                id="vm-images"
                rows={2}
                placeholder="https://…"
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
              />
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={submitting || atLimit}>
                {submitting
                  ? "Saving…"
                  : editingId
                    ? "Save changes"
                    : atLimit
                      ? "Free limit reached"
                      : "Create item"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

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
          title="No menu items yet"
          message="Create your first item above — it will appear here as pending until an admin approves it."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const meta = MENU_STATUS_META[item.status]
            const isLive = item.status === "approved"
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
                    {formatPrice(item.price)} · {item.location}
                  </p>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${meta?.badgeClass ?? ""}`}
                  >
                    {meta?.label ?? item.status}
                  </span>
                </div>
                <Badge variant="outline">{item.category}</Badge>
                <div className="flex gap-2">
                  {(isLive || item.status === "inactive") && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => void handleToggle(item)}
                    >
                      {item.status === "inactive" ? (
                        <>
                          <EyeIcon /> Show
                        </>
                      ) : (
                        <>
                          <EyeOffIcon /> Hide
                        </>
                      )}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId === item._id}
                    onClick={() => startEdit(item)}
                  >
                    <PencilIcon /> Edit
                  </Button>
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
