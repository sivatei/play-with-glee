import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const adminCountRows = (await sql`
      SELECT COUNT(*)::integer AS cnt
      FROM users
      WHERE role IN ('moderator', 'admin')
    `) as { cnt: number }[];

    if (Number(adminCountRows[0]?.cnt ?? 0) > 0) {
      return NextResponse.json(
        { error: "An administrator already exists for this platform." },
        { status: 403 },
      );
    }

    await sql`
      UPDATE users
      SET role = 'admin', updated_at = NOW()
      WHERE id = ${user.id}
    `;

    return NextResponse.json({ ok: true, role: "admin" });
  } catch (error) {
    console.error("Claim owner error:", error);
    return NextResponse.json(
      { error: "Could not assign platform owner role." },
      { status: 500 },
    );
  }
}
