import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { targetUserId?: string };
    const targetUserId = (body.targetUserId ?? "").trim();
    if (!targetUserId || targetUserId === user.id) {
      return NextResponse.json(
        { error: "Invalid player to block." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      INSERT INTO user_blocks (blocker_id, blocked_id)
      VALUES (${user.id}, ${targetUserId})
      ON CONFLICT DO NOTHING
    `;

    // Blocking immediately removes any friendship or pending request
    await sql`
      DELETE FROM friendships
      WHERE LEAST(requester_id, addressee_id) = LEAST(${user.id}::uuid, ${targetUserId}::uuid)
        AND GREATEST(requester_id, addressee_id) = GREATEST(${user.id}::uuid, ${targetUserId}::uuid)
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Block user error:", error);
    return NextResponse.json(
      { error: "Could not block player." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { targetUserId?: string };
    const targetUserId = (body.targetUserId ?? "").trim();
    if (!targetUserId) {
      return NextResponse.json(
        { error: "targetUserId is required." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      DELETE FROM user_blocks
      WHERE blocker_id = ${user.id} AND blocked_id = ${targetUserId}
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Unblock user error:", error);
    return NextResponse.json(
      { error: "Could not unblock player." },
      { status: 500 },
    );
  }
}
