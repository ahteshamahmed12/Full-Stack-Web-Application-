import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
  BETTER_AUTH_URL: z.url(),
  API_URL: z.url(),
});

/** Server configuration. Fails at startup, by name, when something is missing. */
export const env = envSchema.parse(process.env);
