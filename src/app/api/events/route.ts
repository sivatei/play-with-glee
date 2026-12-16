import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import type { CommunityEventItem } from "@/types/community";

export const dynamic = "force-dynamic";

async function ensureDefaultEvents() {
  const sql = getSql();
  const endsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  await sql`
    INSERT INTO community_events (slug, title, description, game_slug, bonus_points, season_tag, active, ends_at)
    VALUES
      (
        'season1-sudoku-focus',
        'Season 1 Daily Sudoku Focus',
        'Complete a Sudoku puzzle during Season 1 to claim bonus Platform Points and Season 1 Challenger cosmetics.',
        'sudoku',
        50,
        'Season 1',
        TRUE,
        ${endsAt}
      ),
      (
        'season1-connect-jam',
        'Season 1 Connect Four Jam',
        'Play any Connect Four match (vs. Bot, Local, Private Room, or Matchmaking) to claim your Season 1 event bonus.',
        'connect-four',
        60,
        'Season 1',
        TRUE,
        ${endsAt}
      )
    ON CONFLICT (slug) DO NOTHING
  `;
}

export async function GET() {
  try {
    await ensureDefaultEvents();
    const user = await getCurrentUser();
    const sql = getSql();

    const rows = (await sql`
      SELECT
        e.id,
        e.slug,
        e.title,
        e.description,
        e.game_slug,
        e.bonus_points,
        e.season_tag,
        e.ends_at,
        EXISTS (
          SELECT 1 FROM event_claims ec
          WHERE ec.event_id = e.id AND ec.user_id = ${user?.id ?? null}
        ) AS claimed,
        EXISTS (
          SELECT 1 FROM match_results mr
          WHERE mr.user_id = ${user?.id ?? null}
            AND mr.game_slug = e.game_slug
        ) AS eligible
      FROM community_events e
      WHERE e.active = TRUE AND e.ends_at > NOW()
      ORDER BY e.bonus_points ASC
    `) as {
      id: string;
      slug: string;
      title: string;
      description: string;
      game_slug: string;
      bonus_points: number;
      season_tag: string;
      ends_at: string | Date;
      claimed: boolean;
      eligible: boolean;
    }[];

    const events: CommunityEventItem[] = rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      description: String(r.description),
      gameSlug: String(r.game_slug),
      bonusPoints: Number(r.bonus_points),
      seasonTag: String(r.season_tag),
      endsAt: new Date(r.ends_at).toISOString(),
      claimed: Boolean(r.claimed),
      eligible: Boolean(r.eligible),
    }));

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Load events error:", error);
    return NextResponse.json(
      { error: "Could not load community events." },
      { status: 500 },
    );
  }
}
