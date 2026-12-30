import type { BetterAuthOptions } from "better-auth";
import { jwt } from "better-auth/plugins";
import { Pool } from "pg";
import { env } from "./env.ts";

const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;

const pool = new Pool({ connectionString: env.DATABASE_URL });
// Hosted databases drop idle connections. The pool replaces them by itself, but
// without a listener Node treats the drop as an uncaught exception.
pool.on("error", (error) => {
  console.warn("Idle database connection dropped:", error.message);
});

/** Shared by the app and by scripts/migrate-auth.mts. */
export const authOptions = {
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: pool,
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  session: { expiresIn: SEVEN_DAYS_IN_SECONDS },
  plugins: [
    jwt({
      // The API verifies these tokens against /api/auth/jwks, so the
      // algorithm must match ALGORITHM in Backend/app/auth.py.
      jwks: { keyPairConfig: { alg: "ES256" } },
      jwt: {
        issuer: env.BETTER_AUTH_URL,
        audience: env.BETTER_AUTH_URL,
        expirationTime: "7d",
        definePayload: () => ({}),
      },
    }),
  ],
} satisfies BetterAuthOptions;
