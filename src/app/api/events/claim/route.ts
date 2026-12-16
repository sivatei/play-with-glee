import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { unlockSeason1Cosmetics } from "@/lib/community/tournaments";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { eventId?: string };
    const eventId = (body.eventId ?? "").trim();
    if (!eventId) {
      return NextResponse.json(
        { error: "eventId is required." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const rows = (await sql`
      SELECT id, game_slug, bonus_points, active
      FROM community_events
      WHERE id = ${eventId}
      LIMIT 1
    `) as {
      id: string;
      game_slug: string;
      bonus_points: number;
      active: boolean;
    }[];

    const ev = rows[0];
    if (!ev || !ev.active) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const played = await sql`
      SELECT 1 FROM match_results
      WHERE user_id = ${user.id} AND game_slug = ${ev.game_slug}
      LIMIT 1
    `;
    if (played.length === 0) {
      return NextResponse.json(
        {
          error: `Play at least 1 ${ev.game_slug} match first to unlock this event reward!`,
        },
        { status: 400 },
      );
    }

    const inserted = await sql`
      INSERT INTO event_claims (event_id, user_id)
      VALUES (${ev.id}, ${user.id})
      ON CONFLICT DO NOTHING
      RETURNING event_id
    `;
    if (inserted.length === 0) {
      return NextResponse.json(
        { error: "You have already claimed this event reward." },
        { status: 409 },
      );
    }

    await sql`
      UPDATE users
      SET
        platform_points = platform_points + ${ev.bonus_points},
        weekly_points = weekly_points + ${ev.bonus_points},
        updated_at = NOW()
      WHERE id = ${user.id}
    `;

    await unlockSeason1Cosmetics(user.id);

    return NextResponse.json({
      ok: true,
      bonusPoints: ev.bonus_points,
    });
  } catch (error) {
    console.error("Claim event error:", error);
    return NextResponse.json(
      { error: "Could not claim event reward." },
      { status: 500 },
    );
  }
}
