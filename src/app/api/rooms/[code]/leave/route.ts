import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { recordMatchOutcomeForPlayers } from "@/lib/multiplayer/rooms";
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
      SELECT id, room_type, game_slug, host_user_id, status, board_state, started_at
      FROM rooms
      WHERE code = ${normalizedCode}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | {
          id: string;
          room_type: "private" | "matchmaking";
          game_slug: string;
          host_user_id: string | null;
          status: string;
          board_state: ConnectFourBoardState;
          started_at: string | Date | null;
        }
      | undefined;

    if (!room) {
      return NextResponse.json({ ok: true });
    }

    const players = (await sql`
      SELECT user_id, seat
      FROM room_players
      WHERE room_id = ${room.id}
      ORDER BY seat ASC
    `) as { user_id: string; seat: 1 | 2 }[];

    const remaining = players.filter((p) => p.user_id !== user.id);

    if (room.status === "playing" && remaining.length === 1) {
      const winner = remaining[0];
      const nextState: ConnectFourBoardState = {
        ...room.board_state,
        winnerUserId: winner.user_id,
        forfeitReason: `${user.username} left the match.`,
      };

      await sql`
        UPDATE rooms
        SET
          status = 'finished',
          board_state = ${JSON.stringify(nextState)}::jsonb,
          finished_at = NOW(),
          updated_at = NOW()
        WHERE id = ${room.id}
      `;

      const durationSeconds = room.started_at
        ? Math.max(
            0,
            Math.round(
              (Date.now() - new Date(room.started_at).getTime()) / 1000,
            ),
          )
        : 0;

      await recordMatchOutcomeForPlayers({
        gameSlug: room.game_slug,
        mode: room.room_type === "matchmaking" ? "matchmaking" : "private-room",
        players: players.map((p) => ({ userId: p.user_id })),
        winnerUserId: winner.user_id,
        isDraw: false,
        durationSeconds,
        movesCount: room.board_state?.movesCount ?? 0,
      });

      return NextResponse.json({ ok: true, forfeited: true });
    }

    await sql`
      DELETE FROM room_players
      WHERE room_id = ${room.id} AND user_id = ${user.id}
    `;

    if (remaining.length === 0) {
      await sql`
        UPDATE rooms
        SET status = 'closed', updated_at = NOW()
        WHERE id = ${room.id}
      `;
    } else if (room.host_user_id === user.id) {
      await sql`
        UPDATE rooms
        SET host_user_id = ${remaining[0].user_id}, updated_at = NOW()
        WHERE id = ${room.id}
      `;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Leave room error:", error);
    return NextResponse.json(
      { error: "Could not leave room." },
      { status: 500 },
    );
  }
}
