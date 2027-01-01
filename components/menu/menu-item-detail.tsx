"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  ArrowLeftIcon,
  CrownIcon,
  MapPinIcon,
  PizzaIcon,
  ShieldCheckIcon,
  StoreIcon,
} from "lucide-react"

import { ApiError, menuApi } from "@/lib/api"
import { categoryLabel } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import { entityId, formatPrice, getInitials, isOptimizableImageUrl } from "@/lib/utils"
import type { MenuItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/states"
import { OrderDialog } from "./order-dialog"

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-16 w-20 rounded-lg" />
          <Skeleton className="h-16 w-20 rounded-lg" />
          <Skeleton className="h-16 w-20 rounded-lg" />
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-11 w-44" />
      </div>
    </div>
  )
}

interface DetailResult {
  key: string
  item: MenuItem | null
  error: string | null
}

export function MenuItemDetail({ id }: { id: string }) {
  const router = useRouter()
  const { user, isLoading: sessionLoading } = useAuthUser()

  const [result, setResult] = useState<DetailResult | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [activeImage, setActiveImage] = useState(0)
  const [orderOpen, setOrderOpen] = useState(false)

  const loadKey = `${id}|${attempt}`
  const fresh = result !== null && result.key === loadKey
  const item = fresh ? result.item : null
  const error = fresh ? result.error : null

  useEffect(() => {
    let cancelled = false

    menuApi
      .get(id)
      .then((res) => {
        if (!cancelled) {
          setResult({ key: loadKey, item: res.item, error: null })
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult({
            key: loadKey,
            item: null,
            error:
              err instanceof ApiError ? err.message : "We couldn't load this item.",
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, attempt, loadKey])

  function handleOrder() {
    if (!user) {
      toast.info("Sign in to place your order.")
      router.push(`/sign-in?redirect=/menu/${id}`)
      return
    }
    if (user.role === "admin") {
      toast.error("Admin accounts can't place customer orders.")
      return
    }
    if (user.role === "vendor") {
      const ownItem = user.id === item?.vendorId || user.id === entityId(item?.vendor)
      if (ownItem) {
        toast.error("You can't order your own menu item.")
        return
      }
    }
    setOrderOpen(true)
  }

  if (error) {
    const notFound =
      error.toLowerCase().includes("couldn't find") || error.toLowerCase().includes("not found")
    return (
      <div className="site-container py-16">
        <ErrorState
          title={notFound ? "This item isn't available" : "Something went wrong"}
          message={
            notFound
              ? "The pizza you're looking for doesn't exist or is no longer offered."
              : error
          }
          onRetry={notFound ? undefined : () => setAttempt((a) => a + 1)}
        />
        <div className="mt-6 text-center">
          <Link
            href="/menu"
            className="text-sm font-semibold text-primary hover:underline"
          >
            ← Back to the menu
          </Link>
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="site-container py-12">
        <DetailSkeleton />
      </div>
    )
  }

  const images = item.images?.length ? item.images : []
  // Clamp so a stale gallery index can't point past a shorter image list
  const currentImageIndex = Math.min(activeImage, Math.max(images.length - 1, 0))
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local restaurant"
  const isPremium = item.vendor?.subscriptionPlan === "premium"
  const isOrderable = item.status === "approved"

  return (
    <div className="site-container py-10 lg:py-14">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Back to the menu
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted">
            {images[currentImageIndex] ? (
              <Image
                src={images[currentImageIndex]}
                alt={`${item.itemName} — image ${currentImageIndex + 1}`}
                unoptimized={!isOptimizableImageUrl(images[currentImageIndex])}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <PizzaIcon className="size-16 text-muted-foreground/40" />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <button
                  key={src + index}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={index === currentImageIndex}
                  className={
                    index === currentImageIndex
                      ? "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-2 ring-primary"
                      : "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-1 ring-border opacity-75 transition hover:opacity-100"
                  }
                >
                  <Image
                    src={src}
                    alt=""
                    unoptimized={!isOptimizableImageUrl(src)}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {categoryLabel(item.category)}
          </span>

          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {item.itemName}
          </h1>

          {/* Vendor */}
          <div className="mt-4 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-heading text-sm font-bold text-secondary-foreground">
              {getInitials(vendorName)}
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <StoreIcon className="size-4 text-muted-foreground" />
                {vendorName}
                {isPremium && (
                  <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                    <CrownIcon className="size-3" />
                    Premium
                  </span>
                )}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPinIcon className="size-3.5" />
                {item.location}
              </p>
            </div>
          </div>

          <p className="mt-5 font-heading text-3xl font-extrabold text-primary">
            {formatPrice(item.price)}
          </p>

          <Separator className="my-5" />

          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            About this item
          </h2>
          <p className="mt-2 leading-relaxed text-foreground/90">{item.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={handleOrder} disabled={!isOrderable || sessionLoading}>
              {isOrderable ? "Order now" : "Not available"}
            </Button>
            {!isOrderable && (
              <span className="text-sm text-muted-foreground">
                This item isn&apos;t open for ordering right now.
              </span>
            )}
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
            Only approved, active items can be ordered — and vendors never see
            their own items here.
          </p>
        </div>
      </div>

      {item && (
        <OrderDialog item={item} open={orderOpen} onOpenChange={setOrderOpen} />
      )}
    </div>
  )
}
