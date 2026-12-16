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
      SELECT id, status, max_players
      FROM rooms
      WHERE code = ${normalizedCode}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | { id: string; status: string; max_players: number }
      | undefined;

    if (!room || room.status === "closed") {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    const existingPlayers = (await sql`
      SELECT user_id, seat
      FROM room_players
      WHERE room_id = ${room.id}
      ORDER BY seat ASC
    `) as { user_id: string; seat: number }[];

    const alreadyInRoom = existingPlayers.some((p) => p.user_id === user.id);
    if (alreadyInRoom) {
      await sql`
        UPDATE room_players
        SET connected = TRUE, last_seen_at = NOW()
        WHERE room_id = ${room.id} AND user_id = ${user.id}
      `;
      const snapshot = await getRoomSnapshot(normalizedCode, user.id);
      return NextResponse.json({ room: snapshot });
    }

    if (room.status !== "lobby") {
      return NextResponse.json(
        { error: "This match has already started." },
        { status: 409 },
      );
    }

    if (existingPlayers.length >= room.max_players) {
      return NextResponse.json(
        { error: "This room is already full." },
        { status: 409 },
      );
    }

    const takenSeats = new Set(existingPlayers.map((p) => p.seat));
    const openSeat = takenSeats.has(1) ? 2 : 1;

    await sql`
      INSERT INTO room_players (room_id, user_id, seat, is_ready, connected)
      VALUES (${room.id}, ${user.id}, ${openSeat}, FALSE, TRUE)
    `;

    const snapshot = await getRoomSnapshot(normalizedCode, user.id);
    return NextResponse.json({ room: snapshot });
  } catch (error) {
    console.error("Join room error:", error);
    return NextResponse.json(
      { error: "Could not join room." },
      { status: 500 },
    );
  }
}
