import Link from "next/link"
import { PizzaIcon } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="site-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link href="/" className="flex items-center gap-2" aria-label="PizzaHub home">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <PizzaIcon className="size-5" />
            </span>
            <span className="font-heading text-xl font-extrabold tracking-tight">
              Pizza<span className="text-primary">Hub</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Hot &amp; fresh pizza from local restaurants, delivered to your door.
            Browse menus, place orders, and track every delivery.
          </p>
        </div>

        <nav aria-label="Explore">
          <h2 className="text-sm font-semibold text-foreground">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link href="/menu" className="transition-colors hover:text-primary">
                Browse menu
              </Link>
            </li>
            <li>
              <Link
                href="/#how-it-works"
                className="transition-colors hover:text-primary"
              >
                How it works
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Account">
          <h2 className="text-sm font-semibold text-foreground">Account</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/sign-in" className="transition-colors hover:text-primary">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="transition-colors hover:text-primary">
                Create account
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="transition-colors hover:text-primary">
                Sell as a vendor
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="site-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p>Made for pizza lovers, by pizza lovers.</p>
        </div>
      </div>
    </footer>
  )
}
