import Link from "next/link"
import {
  BeefIcon,
  CupSodaIcon,
  GemIcon,
  LeafIcon,
  PizzaIcon,
  SaladIcon,
  ArrowRightIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { CATEGORIES } from "@/lib/constants"
import { cn } from "@/lib/utils"

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  classic: PizzaIcon,
  vegetarian: LeafIcon,
  "meat-lovers": BeefIcon,
  specialty: GemIcon,
  sides: SaladIcon,
  beverages: CupSodaIcon,
}

export function Categories() {
  return (
    <section className="border-y border-border bg-card py-16 lg:py-20">
      <div className="site-container">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Explore by category
          </h2>
          <p className="mt-2 text-muted-foreground">
            Six ways to find exactly what you&apos;re craving tonight.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map(({ slug, label }) => {
            const Icon = CATEGORY_ICONS[slug] ?? PizzaIcon
            return (
              <Link
                key={slug}
                href={`/menu?category=${slug}`}
                className={cn(
                  "group flex items-center gap-4 rounded-2xl border border-border bg-background p-5",
                  "transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                )}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <span className="font-heading flex-1 text-base font-semibold leading-snug">
                  {label}
                </span>
                <ArrowRightIcon className="size-4 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
