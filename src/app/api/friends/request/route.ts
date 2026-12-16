import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { isBlockedBetween } from "@/lib/social/friends";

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
        { error: "Invalid target player." },
        { status: 400 },
      );
    }

    if (await isBlockedBetween(user.id, targetUserId)) {
      return NextResponse.json(
        { error: "Cannot send a friend request to this player." },
        { status: 403 },
      );
    }

    const sql = getSql();
    const existing = (await sql`
      SELECT id, status
      FROM friendships
      WHERE LEAST(requester_id, addressee_id) = LEAST(${user.id}::uuid, ${targetUserId}::uuid)
        AND GREATEST(requester_id, addressee_id) = GREATEST(${user.id}::uuid, ${targetUserId}::uuid)
      LIMIT 1
    `) as { id: string; status: string }[];

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error:
            existing[0].status === "accepted"
              ? "You are already friends."
              : "A friend request is already pending.",
        },
        { status: 409 },
      );
    }

    await sql`
      INSERT INTO friendships (requester_id, addressee_id, status)
      VALUES (${user.id}, ${targetUserId}, 'pending')
    `;

    await sql`
      INSERT INTO notifications (user_id, type, actor_id, title, body, link_url)
      VALUES (
        ${targetUserId},
        'friend_request',
        ${user.id},
        ${`${user.username} sent you a friend request`},
        ${`Player ID: ${user.playerId}`},
        '/friends'
      )
    `;

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Send friend request error:", error);
    return NextResponse.json(
      { error: "Could not send friend request." },
      { status: 500 },
    );
  }
}
