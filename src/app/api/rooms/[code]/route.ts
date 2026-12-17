import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db";
import { getGameBySlug } from "@/lib/games-catalog";
import { getRoomSnapshot } from "@/lib/multiplayer/rooms";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { code } = await context.params;
    const room = await getRoomSnapshot(code, user.id);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error("Get room error:", error);
    return NextResponse.json(
      { error: "Could not load room state." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { code } = await context.params;
    const body = (await request.json()) as { gameSlug?: string };
    const gameSlug = (body.gameSlug ?? "").trim();
    const game = getGameBySlug(gameSlug);

    if (!game || !game.modes.some((m) => m !== "Solo")) {
      return NextResponse.json(
        { error: "Please choose a valid multiplayer game." },
        { status: 400 },
      );
    }

    const room = await getRoomSnapshot(code, user.id);
    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.hostUserId !== user.id) {
      return NextResponse.json(
        { error: "Only the room host can change the game." },
        { status: 403 },
      );
    }
    if (room.status !== "lobby") {
      return NextResponse.json(
        { error: "Game can only be changed while in the lobby." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      UPDATE rooms
      SET game_slug = ${game.slug}, updated_at = NOW()
      WHERE id = ${room.id}
    `;

    const updated = await getRoomSnapshot(code, user.id);
    return NextResponse.json({ room: updated });
  } catch (error) {
    console.error("Update room game error:", error);
    return NextResponse.json(
      { error: "Could not change room game." },
      { status: 500 },
    );
  }
}
