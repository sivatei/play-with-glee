import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getRoomSnapshot } from "@/lib/multiplayer/rooms";

export async function POST(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const sql = getSql();

    const roomRows = await sql`
      SELECT id, status
      FROM rooms
      WHERE code = ${normalizedCode}
      LIMIT 1
    `;
    const room = roomRows[0] as { id: string; status: string } | undefined;

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.status !== "lobby") {
      return NextResponse.json(
        { error: "Ready status can only be changed in the lobby." },
        { status: 409 },
      );
    }

    const updated = await sql`
      UPDATE room_players
      SET is_ready = NOT is_ready, last_seen_at = NOW(), connected = TRUE
      WHERE room_id = ${room.id} AND user_id = ${user.id}
      RETURNING is_ready
    `;

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "You are not a member of this room." },
        { status: 403 },
      );
    }

    const snapshot = await getRoomSnapshot(normalizedCode, user.id);
    return NextResponse.json({ room: snapshot });
  } catch (error) {
    console.error("Toggle ready error:", error);
    return NextResponse.json(
      { error: "Could not update ready status." },
      { status: 500 },
    );
  }
}
