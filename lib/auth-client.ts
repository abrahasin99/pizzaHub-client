import { createAuthClient } from "better-auth/react"
import { jwtClient } from "better-auth/client/plugins"

// Single auth client instance — session state updates immediately everywhere
// (navbar, dashboards, guards) because all consumers share this store.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
})

export const { signIn, signUp, signOut, useSession } = authClient
