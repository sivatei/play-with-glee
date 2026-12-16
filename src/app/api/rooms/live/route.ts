import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import type { LiveRoomPreview } from "@/types/community";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT
        r.code,
        r.game_slug,
        r.room_type,
        COALESCE((r.board_state->>'movesCount')::integer, 0) AS moves_count,
        MAX(CASE WHEN rp.seat = 1 THEN u.username END) AS player1_name,
        MAX(CASE WHEN rp.seat = 2 THEN u.username END) AS player2_name
      FROM rooms r
      JOIN room_players rp ON rp.room_id = r.id
      JOIN users u ON u.id = rp.user_id
      WHERE r.status = 'playing'
      GROUP BY r.id, r.code, r.game_slug, r.room_type, r.board_state
      ORDER BY r.updated_at DESC
      LIMIT 12
    `) as {
      code: string;
      game_slug: string;
      room_type: string;
      moves_count: number;
      player1_name: string | null;
      player2_name: string | null;
    }[];

    const liveRooms: LiveRoomPreview[] = rows.map((r) => ({
      code: String(r.code),
      gameSlug: String(r.game_slug),
      roomType: String(r.room_type),
      player1Name: String(r.player1_name ?? "Player 1"),
      player2Name: String(r.player2_name ?? "Player 2"),
      movesCount: Number(r.moves_count || 0),
    }));

    return NextResponse.json({ liveRooms });
  } catch (error) {
    console.error("Load live rooms error:", error);
    return NextResponse.json(
      { error: "Could not load live rooms." },
      { status: 500 },
    );
  }
}
