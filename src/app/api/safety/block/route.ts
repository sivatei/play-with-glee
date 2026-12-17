import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const rows = (await sql`
      SELECT
        u.id AS user_id,
        u.player_id,
        u.username,
        u.avatar_id,
        ub.created_at AS blocked_at
      FROM user_blocks ub
      JOIN users u ON u.id = ub.blocked_id
      WHERE ub.blocker_id = ${user.id}
      ORDER BY ub.created_at DESC
    `) as {
      user_id: string;
      player_id: string;
      username: string;
      avatar_id: string;
      blocked_at: string | Date;
    }[];

    return NextResponse.json({
      blocked: rows.map((r) => ({
        userId: String(r.user_id),
        playerId: String(r.player_id),
        username: String(r.username),
        avatarId: String(r.avatar_id || "owl"),
        blockedAt: new Date(r.blocked_at).toISOString(),
      })),
    });
  } catch (error) {
    console.error("List blocked users error:", error);
    return NextResponse.json(
      { error: "Could not load blocked players." },
      { status: 500 },
    );
  }
}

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
