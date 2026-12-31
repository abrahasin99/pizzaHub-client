import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://localhost:27017/database"
)
const db = client.db(process.env.MONGODB_DATABASE || "pizzahubdb")

/** Public registration may only ever produce these roles — never admin */
const PUBLIC_ROLES = new Set(["customer", "vendor"])

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: true },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: true },
      subscriptionPlan: { type: "string", defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Never allow a public signup (form or API) to grant admin or premium
        before: async (user) => {
          const role =
            typeof user.role === "string" && PUBLIC_ROLES.has(user.role)
              ? user.role
              : "customer"
          return {
            data: {
              ...user,
              role,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          }
        },
      },
    },
  },
  plugins: [
    // Issues Bearer JWTs (GET /api/auth/token) and publishes JWKS
    // (GET /api/auth/jwks) so the Express backend can verify them with jose.
    jwt({
      jwt: {
        issuer:
          process.env.AUTH_ISSUER || process.env.BETTER_AUTH_URL || "http://localhost:3000",
        audience: process.env.AUTH_AUDIENCE || "pizzahub-api",
        expirationTime: "15m",
      },
    }),
  ],
})
