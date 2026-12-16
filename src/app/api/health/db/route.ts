import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT
        NOW() AS server_time,
        current_database() AS database_name,
        version() AS postgres_version
    `;
    const row = rows[0] as
      | {
          server_time: string | Date;
          database_name: string;
          postgres_version: string;
        }
      | undefined;

    return NextResponse.json({
      ok: true,
      database: row?.database_name ?? null,
      serverTime: row?.server_time ?? null,
      postgresVersion: row?.postgres_version ?? null,
    });
  } catch (error) {
    console.error("Neon DB health check failed:", error);
    return NextResponse.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 },
    );
  }
}
