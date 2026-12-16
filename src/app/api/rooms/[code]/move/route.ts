import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  checkConnectFourWinner,
  dropDisc,
  isBoardFull,
} from "@/lib/games/connect-four";
import {
  getRoomSnapshot,
  recordMatchOutcomeForPlayers,
} from "@/lib/multiplayer/rooms";
import type { ConnectFourBoardState } from "@/types/multiplayer";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { col?: number };
    const col = Number(body.col);
    if (!Number.isInteger(col) || col < 0 || col > 6) {
      return NextResponse.json(
        { error: "Invalid column index." },
        { status: 400 },
      );
    }

    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const sql = getSql();

    const roomRows = await sql`
      SELECT id, room_type, game_slug, status, board_state, started_at
      FROM rooms
      WHERE code = ${normalizedCode}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | {
          id: string;
          room_type: "private" | "matchmaking";
          game_slug: string;
          status: string;
          board_state: ConnectFourBoardState;
          started_at: string | Date | null;
        }
      | undefined;

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.status !== "playing") {
      return NextResponse.json(
        { error: "Match is not currently active." },
        { status: 409 },
      );
    }

    const players = (await sql`
      SELECT user_id, seat
      FROM room_players
      WHERE room_id = ${room.id}
      ORDER BY seat ASC
    `) as { user_id: string; seat: 1 | 2 }[];

    const caller = players.find((p) => p.user_id === user.id);
    if (!caller) {
      return NextResponse.json(
        { error: "You are not a player in this room." },
        { status: 403 },
      );
    }

    const state = room.board_state;
    if (state.currentPlayer !== caller.seat) {
      return NextResponse.json(
        { error: "It is not your turn yet." },
        { status: 409 },
      );
    }

    const drop = dropDisc(state.board, col, caller.seat);
    if (!drop) {
      return NextResponse.json(
        { error: "That column is already full." },
        { status: 400 },
      );
    }

    const nextMovesCount = state.movesCount + 1;
    const winResult = checkConnectFourWinner(drop.nextBoard);
    const drawResult = !winResult && isBoardFull(drop.nextBoard);
    const finished = Boolean(winResult || drawResult);

    const nextState: ConnectFourBoardState = {
      ...state,
      board: drop.nextBoard,
      currentPlayer: caller.seat === 1 ? 2 : 1,
      movesCount: nextMovesCount,
      winResult,
      isDraw: drawResult,
      winnerUserId: winResult ? caller.user_id : null,
      forfeitReason: null,
    };

    const nextStatus = finished ? "finished" : "playing";

    // Optimistic turn check in SQL prevents duplicate/race moves
    const updated = await sql`
      UPDATE rooms
      SET
        status = ${nextStatus},
        board_state = ${JSON.stringify(nextState)}::jsonb,
        finished_at = ${finished ? new Date().toISOString() : null},
        updated_at = NOW()
      WHERE id = ${room.id}
        AND status = 'playing'
        AND (board_state->>'movesCount')::integer = ${state.movesCount}
      RETURNING id
    `;

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Board updated concurrently. Refreshing state." },
        { status: 409 },
      );
    }

    await sql`
      UPDATE room_players
      SET last_seen_at = NOW(), connected = TRUE
      WHERE room_id = ${room.id} AND user_id = ${user.id}
    `;

    if (finished) {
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
        winnerUserId: winResult ? caller.user_id : null,
        isDraw: drawResult,
        durationSeconds,
        movesCount: nextMovesCount,
      });
    }

    const snapshot = await getRoomSnapshot(normalizedCode, user.id);
    return NextResponse.json({ room: snapshot });
  } catch (error) {
    console.error("Move error:", error);
    return NextResponse.json(
      { error: "Could not apply move." },
      { status: 500 },
    );
  }
}
