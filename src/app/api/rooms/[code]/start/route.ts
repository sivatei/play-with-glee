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
      SELECT id, host_user_id, status, board_state
      FROM rooms
      WHERE code = ${normalizedCode}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | {
          id: string;
          host_user_id: string | null;
          status: string;
          board_state: ConnectFourBoardState;
        }
      | undefined;

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.host_user_id !== user.id) {
      return NextResponse.json(
        { error: "Only the room host can start the match." },
        { status: 403 },
      );
    }
    if (room.status !== "lobby") {
      return NextResponse.json(
        { error: "Match is not in lobby state." },
        { status: 409 },
      );
    }

    const players = (await sql`
      SELECT user_id, is_ready
      FROM room_players
      WHERE room_id = ${room.id}
    `) as { user_id: string; is_ready: boolean }[];

    if (players.length < 2) {
      return NextResponse.json(
        { error: "Waiting for a second player to join before starting." },
        { status: 400 },
      );
    }

    const unready = players.some(
      (p) => p.user_id !== user.id && !p.is_ready,
    );
    if (unready) {
      return NextResponse.json(
        { error: "All players must be Ready before starting." },
        { status: 400 },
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
    console.error("Start match error:", error);
    return NextResponse.json(
      { error: "Could not start match." },
      { status: 500 },
    );
  }
}
