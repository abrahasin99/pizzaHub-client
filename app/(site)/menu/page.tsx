import type { Metadata } from "next"
import { Suspense } from "react"

import { MenuBrowser } from "@/components/menu/menu-browser"
import { MenuGridSkeleton } from "@/components/menu/menu-skeleton"

export const metadata: Metadata = {
  title: "Browse the menu",
  description:
    "Search, filter, and sort approved pizza menu items from local vendors on PizzaHub.",
}

export default function MenuPage() {
  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="site-container py-10 lg:py-14">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Browse the menu
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Approved and active items from local vendors — search, filter, and
            sort your way to dinner.
          </p>
        </div>
      </header>

      <section className="site-container py-8 lg:py-10">
        <Suspense fallback={<MenuGridSkeleton count={6} />}>
          <MenuBrowser />
        </Suspense>
      </section>
    </>
  )
}
