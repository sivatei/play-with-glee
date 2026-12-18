import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getRoomSnapshot } from "@/lib/multiplayer/rooms";
import {
  CAT_REACTION_TOKENS,
  QUICK_REACTIONS,
  type ConnectFourBoardState,
  type RoomReaction,
} from "@/types/multiplayer";

const ALLOWED_REACTIONS = new Set<string>([
  ...QUICK_REACTIONS,
  ...CAT_REACTION_TOKENS,
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { reaction?: string };
    const text = (body.reaction ?? "").trim();

    if (!ALLOWED_REACTIONS.has(text)) {
      return NextResponse.json(
        { error: "Only preset quick reactions are allowed right now." },
        { status: 400 },
      );
    }

    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const sql = getSql();

    const roomRows = await sql`
      SELECT r.id, r.board_state
      FROM rooms r
      JOIN room_players rp ON rp.room_id = r.id
      WHERE r.code = ${normalizedCode} AND rp.user_id = ${user.id}
      LIMIT 1
    `;
    const room = roomRows[0] as
      | { id: string; board_state: ConnectFourBoardState }
      | undefined;

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    const nextReaction: RoomReaction = {
      id: randomUUID(),
      userId: user.id,
      username: user.username,
      text,
      createdAt: new Date().toISOString(),
    };

    const nextState: ConnectFourBoardState = {
      ...room.board_state,
      reactions: [...(room.board_state?.reactions ?? []), nextReaction].slice(
        -12,
      ),
    };

    await sql`
      UPDATE rooms
      SET board_state = ${JSON.stringify(nextState)}::jsonb, updated_at = NOW()
      WHERE id = ${room.id}
    `;

    const snapshot = await getRoomSnapshot(normalizedCode, user.id);
    return NextResponse.json({ room: snapshot });
  } catch (error) {
    console.error("Reaction error:", error);
    return NextResponse.json(
      { error: "Could not send reaction." },
      { status: 500 },
    );
  }
}
