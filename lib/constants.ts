import type { MenuItemStatus, OrderStatus, Role, SubscriptionPlan } from "./types"

// --- Pizza categories (values stored on menuItems.category) ------------------

export const CATEGORIES = [
  { slug: "classic", label: "Classic Pizzas" },
  { slug: "vegetarian", label: "Vegetarian Pizzas" },
  { slug: "meat-lovers", label: "Meat Lovers" },
  { slug: "specialty", label: "Specialty / Gourmet Pizzas" },
  { slug: "sides", label: "Sides & Appetizers" },
  { slug: "beverages", label: "Beverages & Desserts" },
] as const

export type CategorySlug = (typeof CATEGORIES)[number]["slug"]

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

// --- Status presentation ------------------------------------------------------

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  accepted: {
    label: "Accepted",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-muted text-muted-foreground",
  },
}

export const MENU_STATUS_META: Record<
  MenuItemStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending review",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  approved: {
    label: "Approved",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  },
  inactive: {
    label: "Hidden",
    badgeClass: "bg-muted text-muted-foreground",
  },
}

export const ROLE_META: Record<Role, { label: string }> = {
  customer: { label: "Customer" },
  vendor: { label: "Vendor" },
  admin: { label: "Admin" },
}

// --- Subscription plans --------------------------------------------------------

export const PLAN_LIMITS: Record<SubscriptionPlan, { maxActiveItems: number }> = {
  free: { maxActiveItems: 3 },
  premium: { maxActiveItems: Number.POSITIVE_INFINITY },
}

export const PLAN_FEATURES: Record<
  SubscriptionPlan,
  { title: string; description: string; price: string; features: string[] }
> = {
  free: {
    title: "Free",
    description: "For vendors getting started",
    price: "$0",
    features: [
      "Maximum 3 active menu items",
      "Basic dashboard",
      "Order management",
      "Standard menu placement",
      "No Premium badge",
    ],
  },
  premium: {
    title: "Premium",
    description: "For growing restaurants",
    price: "$19",
    features: [
      "Unlimited active menu items",
      "Premium dashboard benefits",
      "Order management",
      "Featured menu placement",
      "Premium vendor badge",
    ],
  },
}

// --- Roles --------------------------------------------------------------------

export const ROLE_HOME: Record<Role, string> = {
  customer: "/customer",
  vendor: "/vendor",
  admin: "/admin",
}

export function homeForRole(role?: Role | null): string {
  return ROLE_HOME[role ?? "customer"]
}
