// ---------------------------------------------------------------------------
// PizzaHub domain types — the single source of truth for the frontend <-> API
// contract. The Express server must return shapes compatible with these types.
// ---------------------------------------------------------------------------

export type Role = "customer" | "vendor" | "admin"

export type SubscriptionPlan = "free" | "premium"

/** pending = awaiting admin review · inactive = approved but hidden from public */
export type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive"

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled"

export type TransactionStatus = "pending" | "succeeded" | "failed"

/** Better Auth user document extended with PizzaHub fields */
export interface AuthUser {
  id: string
  name: string
  email: string
  image?: string | null
  emailVerified: boolean
  createdAt: string
  updatedAt?: string
  role: Role
  isBlocked: boolean
  businessName?: string | null
  subscriptionPlan: SubscriptionPlan
  subscriptionExpiresAt?: string | null
}

/** Populated vendor reference — server maps `_id` to `id` when joining */
export interface VendorSummary {
  id?: string
  _id?: string
  name: string
  businessName?: string | null
  image?: string | null
  subscriptionPlan?: SubscriptionPlan
}

export interface CustomerSummary {
  id?: string
  _id?: string
  name: string
  email: string
  image?: string | null
}

export interface MenuItem {
  _id: string
  vendorId: string
  itemName: string
  /** one of CATEGORIES slugs, see lib/constants.ts */
  category: string
  description: string
  price: number
  location: string
  images: string[]
  status: MenuItemStatus
  createdAt: string
  /** populated by the server on detail/joined reads */
  vendor?: VendorSummary
}

export interface MenuItemInput {
  itemName: string
  category: string
  description: string
  price: number
  location: string
  images: string[]
}

export interface Order {
  _id: string
  itemId: string
  vendorId: string
  customerId: string
  /** ISO date (yyyy-mm-dd) */
  deliveryDate: string
  deliveryAddress: string
  message?: string
  status: OrderStatus
  createdAt: string
  /** populated joins */
  item?: MenuItem
  customer?: CustomerSummary
  vendor?: VendorSummary
}

export interface OrderInput {
  itemId: string
  deliveryDate: string
  deliveryAddress: string
  message?: string
}

export interface Transaction {
  _id: string
  vendorId: string
  plan: SubscriptionPlan
  amount: number
  currency: string
  stripeSessionId: string
  stripeSubscriptionId?: string
  status: TransactionStatus
  createdAt: string
  vendor?: VendorSummary
}

// --- Stats (always real database counts, never fixtures) ---------------------

export interface CustomerStats {
  totalOrders: number
  pendingOrders: number
  acceptedOrders: number
  rejectedOrders: number
  cancelledOrders: number
}

export interface VendorStats {
  totalMenuItems: number
  activeMenuItems: number
  pendingMenuItems: number
  pendingOrders: number
  acceptedOrders: number
  subscriptionPlan: SubscriptionPlan
}

export interface OrderStatusCount {
  status: OrderStatus
  count: number
}

export interface AdminStats {
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  totalMenuItems: number
  pendingMenuItems: number
  totalTransactions: number
  totalOrders: number
  revenue: number
  ordersByStatus: OrderStatusCount[]
}

// --- Query params ------------------------------------------------------------

export type MenuSort = "default" | "price_asc" | "price_desc"

export interface MenuQuery {
  search?: string
  category?: string
  location?: string
  sort?: MenuSort
  page?: number
  limit?: number
}

export interface AdminMenuQuery extends MenuQuery {
  status?: MenuItemStatus | ""
}

export interface UserQuery {
  search?: string
  role?: Role | ""
}

// --- API envelopes ------------------------------------------------------------

export interface ItemsResponse<T> {
  items: T[]
  total?: number
}

export interface MenuItemResponse {
  item: MenuItem
}

export interface OrderResponse {
  order: Order
}

export interface OrdersResponse {
  orders: Order[]
}

export interface UrlResponse {
  url: string
}

export interface MessageResponse {
  message: string
}
