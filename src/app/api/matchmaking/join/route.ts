import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getGameBySlug } from "@/lib/games-catalog";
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
    const requested = getGameBySlug((body.gameSlug ?? "").trim());
    const gameSlug =
      requested && requested.modes.includes("Public Matchmaking")
        ? requested.slug
        : "connect-four";
    const sql = getSql();

    // Remove stale unmatched queue entries (> 30s without heartbeat)
    await sql`
      DELETE FROM matchmaking_queue
      WHERE matched_room_code IS NULL
        AND last_seen_at < NOW() - INTERVAL '30 seconds'
    `;

    // Look for an active waiting opponent
    const candidates = (await sql`
      SELECT id, user_id
      FROM matchmaking_queue
      WHERE game_slug = ${gameSlug}
        AND user_id <> ${user.id}
        AND matched_room_code IS NULL
        AND last_seen_at > NOW() - INTERVAL '25 seconds'
      ORDER BY created_at ASC
      LIMIT 1
    `) as { id: string; user_id: string }[];

    if (candidates.length > 0) {
      const opponent = candidates[0];
      const roomCode = generateRoomCode();
      const claimed = await sql`
        UPDATE matchmaking_queue
        SET matched_room_code = ${roomCode}
        WHERE id = ${opponent.id} AND matched_room_code IS NULL
        RETURNING user_id
      `;

      if (claimed.length > 0) {
        const initialState = JSON.stringify(createInitialBoardState());
        const roomRows = await sql`
          INSERT INTO rooms (
            code, room_type, game_slug, host_user_id, status, max_players, board_state, started_at
          )
          VALUES (
            ${roomCode}, 'matchmaking', ${gameSlug}, ${opponent.user_id}, 'playing', 2, ${initialState}::jsonb, NOW()
          )
          RETURNING id
        `;
        const roomId = (roomRows[0] as { id: string }).id;

        await sql`
          INSERT INTO room_players (room_id, user_id, seat, is_ready, connected)
          VALUES
            (${roomId}, ${opponent.user_id}, 1, TRUE, TRUE),
            (${roomId}, ${user.id}, 2, TRUE, TRUE)
        `;

        await sql`
          INSERT INTO matchmaking_queue (user_id, game_slug, matched_room_code, last_seen_at)
          VALUES (${user.id}, ${gameSlug}, ${roomCode}, NOW())
          ON CONFLICT (user_id)
          DO UPDATE SET
            game_slug = EXCLUDED.game_slug,
            matched_room_code = EXCLUDED.matched_room_code,
            last_seen_at = NOW()
        `;

        return NextResponse.json({ status: "matched", roomCode });
      }
    }

    await sql`
      INSERT INTO matchmaking_queue (user_id, game_slug, matched_room_code, last_seen_at)
      VALUES (${user.id}, ${gameSlug}, NULL, NOW())
      ON CONFLICT (user_id)
      DO UPDATE SET
        game_slug = EXCLUDED.game_slug,
        matched_room_code = NULL,
        last_seen_at = NOW(),
        created_at = NOW()
    `;

    return NextResponse.json({ status: "searching" });
  } catch (error) {
    console.error("Matchmaking join error:", error);
    return NextResponse.json(
      { error: "Could not join matchmaking queue." },
      { status: 500 },
    );
  }
}
