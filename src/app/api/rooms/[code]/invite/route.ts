import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { areAcceptedFriends, isBlockedBetween } from "@/lib/social/friends";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { friendUserId?: string };
    const friendUserId = (body.friendUserId ?? "").trim();
    if (!friendUserId) {
      return NextResponse.json(
        { error: "friendUserId is required." },
        { status: 400 },
      );
    }

    if (await isBlockedBetween(user.id, friendUserId)) {
      return NextResponse.json(
        { error: "Cannot invite this player." },
        { status: 403 },
      );
    }
    if (!(await areAcceptedFriends(user.id, friendUserId))) {
      return NextResponse.json(
        { error: "You can only send direct room invites to friends." },
        { status: 403 },
      );
    }

    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const sql = getSql();

    const roomRows = (await sql`
      SELECT r.id, r.game_slug, r.status
      FROM rooms r
      JOIN room_players rp ON rp.room_id = r.id
      WHERE r.code = ${normalizedCode} AND rp.user_id = ${user.id}
      LIMIT 1
    `) as { id: string; game_slug: string; status: string }[];

    const room = roomRows[0];
    if (!room || room.status !== "lobby") {
      return NextResponse.json(
        { error: "Room must be open in lobby to send invites." },
        { status: 409 },
      );
    }

    await sql`
      INSERT INTO notifications (user_id, type, actor_id, title, body, link_url)
      VALUES (
        ${friendUserId},
        'room_invite',
        ${user.id},
        ${`${user.username} invited you to play Connect Four`},
        ${`Room Code: ${normalizedCode}`},
        ${`/rooms/${normalizedCode}`}
      )
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Invite friend error:", error);
    return NextResponse.json(
      { error: "Could not send room invite." },
      { status: 500 },
    );
  }
}
