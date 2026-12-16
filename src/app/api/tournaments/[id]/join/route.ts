import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { buildAndStartBracket } from "@/lib/community/tournaments";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const sql = getSql();

    const rows = (await sql`
      SELECT id, status, max_players
      FROM tournaments
      WHERE id = ${id}
      LIMIT 1
    `) as { id: string; status: string; max_players: number }[];
    const tour = rows[0];

    if (!tour) {
      return NextResponse.json(
        { error: "Tournament not found." },
        { status: 404 },
      );
    }
    if (tour.status !== "open") {
      return NextResponse.json(
        { error: "Tournament registration is closed." },
        { status: 409 },
      );
    }

    const countRows = (await sql`
      SELECT COUNT(*)::integer AS cnt
      FROM tournament_participants
      WHERE tournament_id = ${id}
    `) as { cnt: number }[];
    const currentCount = Number(countRows[0]?.cnt ?? 0);

    if (currentCount >= tour.max_players) {
      return NextResponse.json(
        { error: "Tournament is already full." },
        { status: 409 },
      );
    }

    await sql`
      INSERT INTO tournament_participants (tournament_id, user_id, seed)
      VALUES (${id}, ${user.id}, ${currentCount + 1})
      ON CONFLICT DO NOTHING
    `;

    if (currentCount + 1 >= tour.max_players) {
      await buildAndStartBracket(id);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Join tournament error:", error);
    return NextResponse.json(
      { error: "Could not join tournament." },
      { status: 500 },
    );
  }
}
