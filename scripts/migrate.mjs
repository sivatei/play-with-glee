import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

async function runMigrations() {
  const databaseUrl =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "Missing DATABASE_URL_UNPOOLED or DATABASE_URL in environment.",
    );
  }

  const sql = neon(databaseUrl);
  const migrationsDir = path.join(process.cwd(), "db", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const appliedRows = await sql`SELECT filename FROM schema_migrations`;
  const appliedSet = new Set(appliedRows.map((row) => String(row.filename)));

  for (const file of files) {
    if (appliedSet.has(file)) {
      console.log(`Skipping already applied migration: ${file}`);
      continue;
    }

    const fullPath = path.join(migrationsDir, file);
    const content = fs.readFileSync(fullPath, "utf8");
    const withoutLineComments = content
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n");

    const statements = withoutLineComments
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    console.log(`Applying migration: ${file} (${statements.length} statements)...`);
    for (const statement of statements) {
      await sql.query(statement);
    }

    await sql`
      INSERT INTO schema_migrations (filename)
      VALUES (${file})
      ON CONFLICT (filename) DO NOTHING
    `;
    console.log(`Applied: ${file}`);
  }

  console.log("All migrations up to date.");
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
