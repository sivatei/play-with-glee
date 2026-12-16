import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ friendId: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { friendId } = await context.params;
    const sql = getSql();

    await sql`
      DELETE FROM friendships
      WHERE LEAST(requester_id, addressee_id) = LEAST(${user.id}::uuid, ${friendId}::uuid)
        AND GREATEST(requester_id, addressee_id) = GREATEST(${user.id}::uuid, ${friendId}::uuid)
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Remove friend error:", error);
    return NextResponse.json(
      { error: "Could not remove friend." },
      { status: 500 },
    );
  }
}
