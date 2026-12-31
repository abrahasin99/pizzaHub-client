import { BadgeCheckIcon, BikeIcon, FlameIcon, StoreIcon } from "lucide-react"
import type { LucideIcon } from "lucide-react"

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: FlameIcon,
    title: "Straight from the oven",
    text: "Vendors cook to order, so your pizza arrives hot — never reheated.",
  },
  {
    icon: StoreIcon,
    title: "Local kitchens",
    text: "Discover independent pizzerias and restaurants in your neighborhood.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Reviewed before listed",
    text: "Every menu item is approved by our team before customers can order it.",
  },
  {
    icon: BikeIcon,
    title: "Status you can follow",
    text: "Track each order from pending to accepted, right up to your door.",
  },
]

export function WhyUs() {
  return (
    <section className="site-container py-16 lg:py-20">
      <div className="max-w-2xl">
        <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          Why choose PizzaHub?
        </h2>
        <p className="mt-2 text-muted-foreground">
          Built for people who take their pizza seriously — and the restaurants
          that make it.
        </p>
      </div>

      {/* hairline grid: gap-px over a border-colored background */}
      <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="bg-background p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 font-heading text-base font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
