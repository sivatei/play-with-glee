import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | null = null;

/**
 * Returns a cached Neon serverless SQL client configured from DATABASE_URL.
 * Uses the pooled connection string for web/serverless request handling.
 */
export function getSql(): NeonQueryFunction<false, false> {
  if (!cachedSql) {
    const databaseUrl = process.env.DATABASE_URL?.trim().replace(
      /^["']|["']$/g,
      "",
    );
    if (!databaseUrl) {
      throw new Error(
        "DATABASE_URL is not set. Run `neon deploy` to pull Neon environment variables into .env.local.",
      );
    }
    cachedSql = neon(databaseUrl);
  }
  return cachedSql;
}
