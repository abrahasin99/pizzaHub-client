import Image from "next/image"
import Link from "next/link"
import { CrownIcon, MapPinIcon, PizzaIcon, StoreIcon } from "lucide-react"

import { categoryLabel } from "@/lib/constants"
import { formatPrice } from "@/lib/utils"
import type { MenuItem } from "@/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { cn, isOptimizableImageUrl } from "@/lib/utils"

interface MenuItemCardProps {
  item: MenuItem
  className?: string
}

export function MenuItemCard({ item, className }: MenuItemCardProps) {
  const image = item.images?.[0]
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local restaurant"
  const isPremium = item.vendor?.subscriptionPlan === "premium"

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={item.itemName}
            // Vendor-pasted URLs from arbitrary hosts would throw in the
            // optimizer — serve those as-is instead.
            unoptimized={!isOptimizableImageUrl(image)}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PizzaIcon className="size-12 text-muted-foreground/50" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur">
          {categoryLabel(item.category)}
        </span>
        {isPremium && (
          <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-xs font-semibold text-accent-foreground">
            <CrownIcon className="size-3" />
            Premium
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-base leading-snug font-semibold line-clamp-2">
          {item.itemName}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <StoreIcon className="size-3.5" />
            <span className="max-w-36 truncate">{vendorName}</span>
          </span>
          <span className="flex items-center gap-1">
            <MapPinIcon className="size-3.5" />
            {item.location}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="font-heading text-lg font-bold text-primary">
            {formatPrice(item.price)}
          </span>
          <Link
            href={`/menu/${item._id}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  )
}
