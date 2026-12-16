import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  createInitialBoardState,
  generateRoomCode,
} from "@/lib/multiplayer/rooms";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      gameSlug?: string;
    };
    const gameSlug = body.gameSlug === "connect-four" ? "connect-four" : "connect-four";
    const initialState = JSON.stringify(createInitialBoardState());
    const sql = getSql();

    let createdCode: string | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateRoomCode();
      try {
        const roomRows = await sql`
          INSERT INTO rooms (code, room_type, game_slug, host_user_id, status, max_players, board_state)
          VALUES (${code}, 'private', ${gameSlug}, ${user.id}, 'lobby', 2, ${initialState}::jsonb)
          RETURNING id, code
        `;
        const room = roomRows[0] as { id: string; code: string };
        await sql`
          INSERT INTO room_players (room_id, user_id, seat, is_ready, connected)
          VALUES (${room.id}, ${user.id}, 1, FALSE, TRUE)
        `;
        createdCode = room.code;
        break;
      } catch (err) {
        const pgErr = err as { code?: string };
        if (pgErr.code === "23505") {
          continue;
        }
        throw err;
      }
    }

    if (!createdCode) {
      return NextResponse.json(
        { error: "Could not create a unique room code. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ code: createdCode }, { status: 201 });
  } catch (error) {
    console.error("Create room error:", error);
    return NextResponse.json(
      { error: "Could not create private room." },
      { status: 500 },
    );
  }
}
