import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import type { CommunityEventItem } from "@/types/community";

export const dynamic = "force-dynamic";

function getPeriodBounds() {
  const now = new Date();
  const dayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  const dayKey = dayStart.toISOString().slice(0, 10);

  const utcDay = dayStart.getUTCDay();
  const daysSinceMonday = utcDay === 0 ? 6 : utcDay - 1;
  const weekStart = new Date(
    dayStart.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000,
  );
  const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  const weekKey = weekStart.toISOString().slice(0, 10);

  return {
    dayStart: dayStart.toISOString(),
    dayEnd: dayEnd.toISOString(),
    dayKey,
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    weekKey,
  };
}

async function ensureDefaultEvents(bounds: ReturnType<typeof getPeriodBounds>) {
  const sql = getSql();

  await sql`
    INSERT INTO community_events (slug, title, description, game_slug, bonus_points, season_tag, active, ends_at)
    VALUES
      (
        ${`daily-sudoku-${bounds.dayKey}`},
        'Daily Sudoku Focus',
        'Complete 1 Sudoku puzzle today.',
        'sudoku',
        40,
        'Daily',
        TRUE,
        ${bounds.dayEnd}
      ),
      (
        ${`daily-connect-${bounds.dayKey}`},
        'Daily Connect Four Match',
        'Play 1 Connect Four match today.',
        'connect-four',
        50,
        'Daily',
        TRUE,
        ${bounds.dayEnd}
      ),
      (
        ${`daily-reaction-${bounds.dayKey}`},
        'Daily Reaction Sprint',
        'Complete 1 Reaction Speed run today.',
        'reaction-speed',
        35,
        'Daily',
        TRUE,
        ${bounds.dayEnd}
      ),
      (
        ${`weekly-sudoku-${bounds.weekKey}`},
        'Weekly Sudoku Marathon',
        'Complete 3 Sudoku puzzles this week.',
        'sudoku',
        120,
        'Weekly',
        TRUE,
        ${bounds.weekEnd}
      ),
      (
        ${`weekly-connect-${bounds.weekKey}`},
        'Weekly Connect Four Clash',
        'Play 3 Connect Four matches this week.',
        'connect-four',
        150,
        'Weekly',
        TRUE,
        ${bounds.weekEnd}
      ),
      (
        ${`weekly-reaction-${bounds.weekKey}`},
        'Weekly Reflex Challenge',
        'Complete 3 Reaction Speed runs this week.',
        'reaction-speed',
        100,
        'Weekly',
        TRUE,
        ${bounds.weekEnd}
      )
    ON CONFLICT (slug) DO NOTHING
  `;
}

export async function GET() {
  try {
    const bounds = getPeriodBounds();
    await ensureDefaultEvents(bounds);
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
        CASE
          WHEN e.season_tag = 'Weekly' THEN (
            SELECT COUNT(*)::int FROM match_results mr
            WHERE mr.user_id = ${user?.id ?? null}
              AND mr.game_slug = e.game_slug
              AND mr.created_at >= ${bounds.weekStart}
          ) >= 3
          ELSE (
            SELECT COUNT(*)::int FROM match_results mr
            WHERE mr.user_id = ${user?.id ?? null}
              AND mr.game_slug = e.game_slug
              AND mr.created_at >= ${bounds.dayStart}
          ) >= 1
        END AS eligible
      FROM community_events e
      WHERE e.active = TRUE
        AND e.ends_at > NOW()
        AND e.season_tag IN ('Daily', 'Weekly')
      ORDER BY
        CASE WHEN e.season_tag = 'Daily' THEN 0 ELSE 1 END,
        e.bonus_points ASC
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
      { error: "Could not load events." },
      { status: 500 },
    );
  }
}
