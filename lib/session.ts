"use client"

import { useSession } from "@/lib/auth-client"
import { homeForRole } from "@/lib/constants"
import type { AuthUser, Role } from "@/lib/types"

/**
 * Session access with PizzaHub's extended user fields typed.
 * `isPending` is true while Better Auth resolves the session (page reloads
 * included) — show a loading state, never bounce to /sign-in during this.
 */
export function useAuthUser() {
  const { data, isPending, error, refetch } = useSession()
  const user = (data?.user as unknown as AuthUser | undefined) ?? null

  return {
    user,
    isLoading: isPending,
    isAuthenticated: Boolean(user),
    error,
    refetch,
  }
}

/** Route the user to their own dashboard after sign-in / sign-up */
export function redirectPathForRole(role?: Role | null): string {
  return homeForRole(role)
}

export function hasRole(user: AuthUser | null, ...roles: Role[]): boolean {
  return Boolean(user && roles.includes(user.role))
}
