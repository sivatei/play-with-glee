import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      friendshipId?: string;
      action?: "accept" | "reject" | "cancel";
    };

    const friendshipId = (body.friendshipId ?? "").trim();
    const action = body.action;
    if (!friendshipId || !action) {
      return NextResponse.json(
        { error: "friendshipId and action are required." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const rows = (await sql`
      SELECT id, requester_id, addressee_id, status
      FROM friendships
      WHERE id = ${friendshipId}
      LIMIT 1
    `) as {
      id: string;
      requester_id: string;
      addressee_id: string;
      status: string;
    }[];

    const friendship = rows[0];
    if (!friendship || friendship.status !== "pending") {
      return NextResponse.json(
        { error: "Pending friend request not found." },
        { status: 404 },
      );
    }

    if (action === "accept") {
      if (friendship.addressee_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      await sql`
        UPDATE friendships
        SET status = 'accepted', updated_at = NOW()
        WHERE id = ${friendship.id}
      `;
      await sql`
        INSERT INTO notifications (user_id, type, actor_id, title, body, link_url)
        VALUES (
          ${friendship.requester_id},
          'friend_accepted',
          ${user.id},
          ${`${user.username} accepted your friend request`},
          'You can now message and invite each other to rooms.',
          '/friends'
        )
      `;
      return NextResponse.json({ ok: true });
    }

    if (action === "reject") {
      if (friendship.addressee_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      await sql`DELETE FROM friendships WHERE id = ${friendship.id}`;
      return NextResponse.json({ ok: true });
    }

    if (action === "cancel") {
      if (friendship.requester_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      await sql`DELETE FROM friendships WHERE id = ${friendship.id}`;
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("Respond friend request error:", error);
    return NextResponse.json(
      { error: "Could not update friend request." },
      { status: 500 },
    );
  }
}
