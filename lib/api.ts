// ---------------------------------------------------------------------------
// Typed API client for the PizzaHub Express backend.
//
// - Base URL comes from NEXT_PUBLIC_SERVER_URL.
// - Protected calls obtain a JWT from Better Auth (GET /api/auth/token) and
//   send it as `Authorization: Bearer <token>`. The backend verifies it via
//   the Better Auth JWKS endpoint — never trust anything sent from the client.
// - All failures throw ApiError with a human-readable message.
// ---------------------------------------------------------------------------

import type {
  AdminMenuQuery,
  AdminStats,
  AuthUser,
  CustomerStats,
  ItemsResponse,
  MenuItem,
  MenuItemInput,
  MenuItemResponse,
  MenuItemStatus,
  MenuQuery,
  MessageResponse,
  OrderInput,
  OrderResponse,
  OrdersResponse,
  Transaction,
  UrlResponse,
  UserQuery,
  VendorStats,
} from "./types"

const API_URL = (process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:8000").replace(
  /\/+$/,
  ""
)

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

function defaultErrorMessage(status: number): string {
  if (status === 401) return "Your session expired. Please sign in again."
  if (status === 403) return "You don't have permission to do that."
  if (status === 404) return "We couldn't find what you were looking for."
  if (status >= 500) return "Something went wrong on our side. Please try again."
  return "The request could not be completed."
}

// --- JWT retrieval (Better Auth session → backend Bearer token) ---------------

let tokenCache: { token: string; fetchedAt: number } | null = null
/** Refresh a little before Better Auth's 15-minute token expiry */
const TOKEN_TTL_MS = 10 * 60 * 1000

export function clearJwtCache(): void {
  tokenCache = null
}

async function fetchJwt(): Promise<string | null> {
  if (tokenCache && Date.now() - tokenCache.fetchedAt < TOKEN_TTL_MS) {
    return tokenCache.token
  }
  if (typeof window === "undefined") return null
  try {
    const res = await fetch("/api/auth/token", { credentials: "include" })
    if (!res.ok) return null
    const data: unknown = await res.json()
    const token =
      data && typeof data === "object" && "token" in data
        ? (data as { token?: unknown }).token
        : null
    if (typeof token !== "string" || !token) return null
    tokenCache = { token, fetchedAt: Date.now() }
    return token
  } catch {
    return null
  }
}

// --- Core request helper -------------------------------------------------------

type QueryValue = string | number | boolean | null | undefined

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  /** JSON body — ignored when `formData` is provided */
  body?: unknown
  formData?: FormData
  query?: Record<string, QueryValue>
  /** Require a JWT and send it as a Bearer token (default false) */
  auth?: boolean
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(`${API_URL}${path}`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

function extractMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const p = payload as Record<string, unknown>
    if (typeof p.message === "string" && p.message) return p.message
    if (typeof p.error === "string" && p.error) return p.error
    if (p.error && typeof p.error === "object" && "message" in p.error) {
      const m = (p.error as { message?: unknown }).message
      if (typeof m === "string" && m) return m
    }
  }
  return defaultErrorMessage(status)
}

async function parsePayload(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

async function doFetch(
  url: string,
  options: RequestOptions,
  token: string | null
): Promise<Response> {
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body !== undefined && !options.formData) {
    headers["Content-Type"] = "application/json"
  }
  return fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.formData ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
  })
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, options.query)
  const needsAuth = options.auth === true

  let token: string | null = null
  if (needsAuth) {
    token = await fetchJwt()
    if (!token) {
      throw new ApiError("Please sign in to continue.", 401)
    }
  }

  let res: Response
  try {
    res = await doFetch(url, options, token)
  } catch {
    throw new ApiError("Could not reach the server. Check your connection.", 0)
  }

  // One retry after refreshing the token when the backend rejects it
  if (needsAuth && res.status === 401) {
    clearJwtCache()
    const fresh = await fetchJwt()
    if (fresh) {
      try {
        res = await doFetch(url, options, fresh)
      } catch {
        throw new ApiError("Could not reach the server. Check your connection.", 0)
      }
    }
  }

  const payload = await parsePayload(res)
  if (!res.ok) {
    throw new ApiError(extractMessage(payload, res.status), res.status)
  }
  return payload as T
}

// --- Resource endpoints ---------------------------------------------------------

export const menuApi = {
  /** Public: approved + active items with search/filter/sort/pagination */
  list(query: MenuQuery = {}) {
    return apiFetch<ItemsResponse<MenuItem>>("/api/menu", { query: { ...query } })
  },
  /** Public: filter options for the browse page */
  locations() {
    return apiFetch<{ locations: string[] }>("/api/menu/locations")
  },
  /** Public: at least 6 approved + active items for the homepage */
  featured() {
    return apiFetch<ItemsResponse<MenuItem>>("/api/menu/featured")
  },
  /** Public: single approved + active item; 404 for anything else */
  get(id: string) {
    return apiFetch<MenuItemResponse>(`/api/menu/${id}`)
  },
}

export const orderApi = {
  /** Customer places an order — server derives vendor, item, price, customer */
  create(input: OrderInput) {
    return apiFetch<OrderResponse>("/api/orders", { method: "POST", body: input, auth: true })
  },
  /** Customer: own orders */
  mine() {
    return apiFetch<OrdersResponse>("/api/orders/mine", { auth: true })
  },
  /** Vendor: orders for own menu items */
  forVendor() {
    return apiFetch<OrdersResponse>("/api/orders/vendor", { auth: true })
  },
  get(id: string) {
    return apiFetch<OrderResponse>(`/api/orders/${id}`, { auth: true })
  },
  /** Customer cancels own pending order */
  cancel(id: string) {
    return apiFetch<OrderResponse>(`/api/orders/${id}/cancel`, {
      method: "PATCH",
      auth: true,
    })
  },
  /** Vendor accepts/rejects own pending order */
  setStatus(id: string, status: "accepted" | "rejected") {
    return apiFetch<OrderResponse>(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    })
  },
}

export const vendorApi = {
  menu() {
    return apiFetch<ItemsResponse<MenuItem>>("/api/vendor/menu", { auth: true })
  },
  createItem(input: MenuItemInput) {
    return apiFetch<MenuItemResponse>("/api/vendor/menu", {
      method: "POST",
      body: input,
      auth: true,
    })
  },
  updateItem(id: string, input: Partial<MenuItemInput>) {
    return apiFetch<MenuItemResponse>(`/api/vendor/menu/${id}`, {
      method: "PUT",
      body: input,
      auth: true,
    })
  },
  deleteItem(id: string) {
    return apiFetch<MessageResponse>(`/api/vendor/menu/${id}`, {
      method: "DELETE",
      auth: true,
    })
  },
  /** Toggle visibility of an approved item (approved ⇄ inactive) */
  setStatus(id: string, status: "approved" | "inactive") {
    return apiFetch<MenuItemResponse>(`/api/vendor/menu/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    })
  },
  stats() {
    return apiFetch<VendorStats>("/api/vendor/stats", { auth: true })
  },
}

export const adminApi = {
  stats() {
    return apiFetch<AdminStats>("/api/admin/stats", { auth: true })
  },
  users(query: UserQuery = {}) {
    return apiFetch<ItemsResponse<AuthUser>>("/api/admin/users", {
      query: { ...query },
      auth: true,
    })
  },
  menu(query: AdminMenuQuery = {}) {
    return apiFetch<ItemsResponse<MenuItem>>("/api/admin/menu", {
      query: { ...query },
      auth: true,
    })
  },
  setMenuStatus(id: string, status: MenuItemStatus) {
    return apiFetch<MenuItemResponse>(`/api/admin/menu/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    })
  },
  deleteMenuItem(id: string) {
    return apiFetch<MessageResponse>(`/api/admin/menu/${id}`, {
      method: "DELETE",
      auth: true,
    })
  },
  transactions() {
    return apiFetch<ItemsResponse<Transaction>>("/api/admin/transactions", { auth: true })
  },
  /** All orders with customer/item/vendor populated (admin oversight) */
  orders() {
    return apiFetch<OrdersResponse>("/api/admin/orders", { auth: true })
  },
}

export const customerApi = {
  stats() {
    return apiFetch<CustomerStats>("/api/customer/stats", { auth: true })
  },
}

export const profileApi = {
  /** Allowed: name, image, businessName — never role or subscription */
  update(input: { name?: string; image?: string; businessName?: string }) {
    return apiFetch<{ user: AuthUser }>("/api/profile", {
      method: "PATCH",
      body: input,
      auth: true,
    })
  },
}

export const paymentApi = {
  /** Creates a Stripe Checkout Session for Premium and returns its URL */
  createCheckout() {
    return apiFetch<UrlResponse>("/api/payments/checkout", {
      method: "POST",
      auth: true,
    })
  },
}

/** Uploads an actual image file through the backend (ImgBB key stays server-side) */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("image", file)
  const res = await apiFetch<UrlResponse>("/api/upload", { method: "POST", formData, auth: true })
  if (!res.url) throw new ApiError("The upload did not return an image URL.", 0)
  return res.url
}
