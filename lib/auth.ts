import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not configured");
}

const databaseName = process.env.MONGODB_DATABASE || "pizzaHub";

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
};

const client =
  globalForMongo.mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client;
}

const db = client.db(databaseName);

/** Public registration may only ever produce these roles — never admin */
const PUBLIC_ROLES = new Set(["customer", "vendor"])

// Normalise BETTER_AUTH_URL: drop any trailing comment/whitespace or slash so
// it parses as a clean origin (a stray " # comment" in .env breaks origin checks).
const rawBaseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000")
  .trim()
  .split(/\s/)[0]
  .replace(/\/+$/, "")
let baseURLOwnOrigin: string | null = null
try {
  baseURLOwnOrigin = new URL(rawBaseURL).origin
} catch {
  baseURLOwnOrigin = null
}
const isLocalBaseURL =
  baseURLOwnOrigin === "http://localhost:3000" ||
  baseURLOwnOrigin?.startsWith("http://localhost:") ||
  baseURLOwnOrigin?.startsWith("http://127.0.0.1:")

export const auth = betterAuth({
  baseURL: rawBaseURL,
  // Better Auth rejects (403 INVALID_ORIGIN) any POST whose Origin isn't
  // trusted. The default trust is only BETTER_AUTH_URL's origin, so visiting
  // via 127.0.0.1 or a different port (Next picks 3001 when 3000 is busy)
  // breaks sign-in/sign-up. Trust loopback origins on any port in dev.
  trustedOrigins: [
    ...(baseURLOwnOrigin ? [baseURLOwnOrigin] : []),
    ...(isLocalBaseURL
      ? ["http://localhost:*", "http://127.0.0.1:*"]
      : []),
  ],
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
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      // Set server-side by the create hook below — never accepted from clients.
      // These must be declared here or Better Auth strips them from the user
      // document/session (lib/types.ts and the backend expect them).
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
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
        issuer: process.env.AUTH_ISSUER || rawBaseURL,
        audience: process.env.AUTH_AUDIENCE || "pizzahub-api",
        expirationTime: "15m",
      },
    }),
  ],
})
