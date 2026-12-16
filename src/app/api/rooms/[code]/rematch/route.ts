import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  createInitialBoardState,
  getRoomSnapshot,
} from "@/lib/multiplayer/rooms";
import type { ConnectFourBoardState } from "@/types/multiplayer";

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
      SELECT r.id, r.status, r.board_state
      FROM rooms r
      JOIN room_players rp ON rp.room_id = r.id
      WHERE r.code = ${normalizedCode} AND rp.user_id = ${user.id}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | { id: string; status: string; board_state: ConnectFourBoardState }
      | undefined;

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.status !== "finished") {
      return NextResponse.json(
        { error: "Rematch is only available after a match finishes." },
        { status: 409 },
      );
    }

    const freshState = createInitialBoardState(room.board_state?.reactions ?? []);

    await sql`
      UPDATE rooms
      SET
        status = 'playing',
        board_state = ${JSON.stringify(freshState)}::jsonb,
        started_at = NOW(),
        finished_at = NULL,
        updated_at = NOW()
      WHERE id = ${room.id}
    `;

    const snapshot = await getRoomSnapshot(normalizedCode, user.id);
    return NextResponse.json({ room: snapshot });
  } catch (error) {
    console.error("Rematch error:", error);
    return NextResponse.json(
      { error: "Could not start rematch." },
      { status: 500 },
    );
  }
}
