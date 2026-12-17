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
    const body = (await request.json()) as {
      gameSlug?: string;
      maxPlayers?: number;
    };

    const room = await getRoomSnapshot(code, user.id);
    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if (room.hostUserId !== user.id) {
      return NextResponse.json(
        { error: "Only the room host can update lobby settings." },
        { status: 403 },
      );
    }
    if (room.status !== "lobby") {
      return NextResponse.json(
        { error: "Lobby settings can only be changed before the match starts." },
        { status: 400 },
      );
    }

    const nextSlug = (body.gameSlug ?? room.gameSlug).trim();
    const game = getGameBySlug(nextSlug);
    if (!game || !game.modes.some((m) => m !== "Solo")) {
      return NextResponse.json(
        { error: "Please choose a valid multiplayer game." },
        { status: 400 },
      );
    }

    const supportsGroup = game.modes.includes("Multiplayer");
    const maxAllowed = supportsGroup ? 8 : 2;
    const minAllowed = Math.max(2, room.players.length);

    let nextMaxPlayers =
      typeof body.maxPlayers === "number"
        ? Math.floor(body.maxPlayers)
        : room.maxPlayers;
    if (nextMaxPlayers > maxAllowed) nextMaxPlayers = maxAllowed;
    if (nextMaxPlayers < minAllowed) {
      return NextResponse.json(
        {
          error: `At least ${minAllowed} players are already in this room.`,
        },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      UPDATE rooms
      SET
        game_slug = ${game.slug},
        max_players = ${nextMaxPlayers},
        updated_at = NOW()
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
