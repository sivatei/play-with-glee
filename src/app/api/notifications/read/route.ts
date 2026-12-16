import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      notificationId?: string;
    };
    const sql = getSql();

    if (body.notificationId) {
      await sql`
        UPDATE notifications
        SET is_read = TRUE
        WHERE id = ${body.notificationId} AND user_id = ${user.id}
      `;
    } else {
      await sql`
        UPDATE notifications
        SET is_read = TRUE
        WHERE user_id = ${user.id} AND is_read = FALSE
      `;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Mark notifications read error:", error);
    return NextResponse.json(
      { error: "Could not update notifications." },
      { status: 500 },
    );
  }
}
