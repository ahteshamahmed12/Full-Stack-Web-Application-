// Creates or updates Better Auth's tables. Safe to run repeatedly.
import { getAuthTables } from "better-auth/db";
import { getMigrations } from "better-auth/db/migration";
import { escapeIdentifier } from "pg";
import { authOptions } from "../lib/auth-options.ts";

const { runMigrations, toBeCreated, toBeAdded } =
  await getMigrations(authOptions);
await runMigrations();

// Supabase can publish these tables through its Data API. With RLS on and no
// policies, that API sees no rows; this app owns the tables, so it still can.
for (const { modelName } of Object.values(getAuthTables(authOptions))) {
  await authOptions.database.query(
    `ALTER TABLE ${escapeIdentifier(modelName)} ENABLE ROW LEVEL SECURITY`,
  );
}
await authOptions.database.end();

const changed = [...toBeCreated, ...toBeAdded].map(({ table }) => table);
console.log(
  changed.length > 0
    ? `Auth tables updated: ${changed.join(", ")}`
    : "Auth tables already up to date",
);
