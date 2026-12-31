import Link from "next/link"
import { ArrowRightIcon, ChefHatIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export function VendorCta() {
  return (
    <section className="site-container pb-16 lg:pb-24">
      <div className="flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-flame px-7 py-10 text-[#2a1409] sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="max-w-xl">
          <span className="flex size-11 items-center justify-center rounded-xl bg-[#2a1409]/10">
            <ChefHatIcon className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Run a restaurant?
          </h2>
          <p className="mt-2 text-sm leading-relaxed sm:text-base">
            List your menu on PizzaHub, reach hungry customers nearby, and manage
            every order from one dashboard.
          </p>
        </div>
        <Link
          href="/sign-up"
          className={buttonVariants({
            size: "lg",
            className: "shrink-0 bg-[#2a1409] text-cream hover:bg-[#2a1409]/85",
          })}
        >
          Start selling
          <ArrowRightIcon className="ml-1 size-4" />
        </Link>
      </div>
    </section>
  )
}
