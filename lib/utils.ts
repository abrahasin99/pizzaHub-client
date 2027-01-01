export { cn } from "cn"

/**
 * Whether a (possibly vendor-supplied) image URL may go through the Next.js
 * optimizer. Hosts must match `images.remotePatterns` in next.config.ts;
 * anything else must render with `unoptimized`, or next/image throws
 * "Invalid src prop … hostname is not configured".
 */
const OPTIMIZABLE_HOSTS = ["ibb.co", "images.unsplash.com", "placehold.co", "lh3.googleusercontent.com"]

export function isOptimizableImageUrl(src: string): boolean {
  if (src.startsWith("/")) return true
  try {
    const { hostname } = new URL(src)
    return OPTIMIZABLE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

/** MongoDB ObjectId shape — used to validate dynamic route ids before fetching */
export function isObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id)
}

/** Resolves an id from a populated reference (`id` or Mongo `_id`) */
export function entityId(
  entity?: { id?: string; _id?: string } | null
): string | null {
  return entity?.id ?? entity?._id ?? null
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export function formatPrice(amount: number): string {
  return priceFormatter.format(amount)
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  return dateTimeFormatter.format(date)
}

const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

/** "3 days ago" / "in 2 hours" — used for request dates and timelines */
export function relativeTime(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  const diffMs = date.getTime() - Date.now()
  const minutes = Math.round(diffMs / 60_000)
  const abs = Math.abs(minutes)
  if (abs < 60) return relativeFormatter.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, "hour")
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 30) return relativeFormatter.format(days, "day")
  const months = Math.round(days / 30)
  if (Math.abs(months) < 12) return relativeFormatter.format(months, "month")
  return relativeFormatter.format(Math.round(months / 12), "year")
}

export function getInitials(name?: string | null): string {
  if (!name) return "?"
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

/** Minimum delivery date input value (today, yyyy-mm-dd) */
export function todayIsoDate(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}
