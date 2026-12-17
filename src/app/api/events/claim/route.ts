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
      SELECT id, game_slug, bonus_points, season_tag, active, ends_at
      FROM community_events
      WHERE id = ${eventId}
      LIMIT 1
    `) as {
      id: string;
      game_slug: string;
      bonus_points: number;
      season_tag: string;
      active: boolean;
      ends_at: string | Date;
    }[];

    const ev = rows[0];
    if (!ev || !ev.active || new Date(ev.ends_at).getTime() <= Date.now()) {
      return NextResponse.json({ error: "Event not found or expired." }, { status: 404 });
    }

    const now = new Date();
    const dayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const utcDay = dayStart.getUTCDay();
    const daysSinceMonday = utcDay === 0 ? 6 : utcDay - 1;
    const weekStart = new Date(
      dayStart.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000,
    );

    const isWeekly = ev.season_tag === "Weekly";
    const requiredMatches = isWeekly ? 3 : 1;
    const since = isWeekly ? weekStart.toISOString() : dayStart.toISOString();

    const playedRows = (await sql`
      SELECT COUNT(*)::int AS count FROM match_results
      WHERE user_id = ${user.id}
        AND game_slug = ${ev.game_slug}
        AND created_at >= ${since}
    `) as { count: number }[];
    const playedCount = Number(playedRows[0]?.count ?? 0);

    if (playedCount < requiredMatches) {
      return NextResponse.json(
        {
          error: `Play ${requiredMatches} ${ev.game_slug} ${requiredMatches === 1 ? "match" : "matches"} ${isWeekly ? "this week" : "today"} to unlock this reward (${playedCount}/${requiredMatches}).`,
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
