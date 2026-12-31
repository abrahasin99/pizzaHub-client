"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon } from "lucide-react"

import { ApiError, menuApi } from "@/lib/api"
import type { MenuItem } from "@/lib/types"
import { MenuItemCard } from "@/components/menu/menu-item-card"
import { MenuGridSkeleton } from "@/components/menu/menu-skeleton"
import { EmptyState, ErrorState } from "@/components/shared/states"

export function FeaturedMenu() {
  const [items, setItems] = useState<MenuItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false

    menuApi
      .featured()
      .then((res) => {
        if (!cancelled) setItems(res.items ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "We couldn't load the featured menu."
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  function retry() {
    setItems(null)
    setError(null)
    setAttempt((a) => a + 1)
  }

  return (
    <section className="site-container py-16 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Fresh from the menu
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Approved and active items, straight from our vendors&apos; kitchens.
            </p>
          </div>
          <Link
            href="/menu"
            className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View full menu
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorState
              title="Featured menu is unavailable"
              message={error}
              onRetry={retry}
            />
          ) : items === null ? (
            <MenuGridSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No menu items yet"
              message="Once vendors publish their pizzas, the freshest ones will show up here."
              action={
                <Link href="/sign-up" className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  Become a vendor
                  <ArrowRightIcon className="size-4" />
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.slice(0, 6).map((item) => (
                <MenuItemCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  )
}
