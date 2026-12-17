import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function getEventPeriodStarts() {
  const now = new Date();
  const dayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const utcDay = dayStart.getUTCDay();
  const daysSinceMonday = utcDay === 0 ? 6 : utcDay - 1;
  const weekStart = new Date(
    dayStart.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000,
  );
  return {
    dayStart: dayStart.toISOString(),
    weekStart: weekStart.toISOString(),
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        friendRequests: 0,
        unreadMessages: 0,
        unreadNotifications: 0,
        claimableEvents: 0,
      });
    }

    const sql = getSql();
    const bounds = getEventPeriodStarts();

    const [reqRows, msgRows, notifRows, eventRows] = await Promise.all([
      sql`
        SELECT COUNT(*)::int AS count
        FROM friendships
        WHERE addressee_id = ${user.id}
          AND status = 'pending'
      `,
      sql`
        SELECT COUNT(*)::int AS count
        FROM direct_messages
        WHERE recipient_id = ${user.id}
          AND read_at IS NULL
      `,
      sql`
        SELECT COUNT(*)::int AS count
        FROM notifications
        WHERE user_id = ${user.id}
          AND is_read = FALSE
      `,
      sql`
        SELECT COUNT(*)::int AS count
        FROM community_events e
        WHERE e.active = TRUE
          AND e.ends_at > NOW()
          AND e.season_tag IN ('Daily', 'Weekly')
          AND NOT EXISTS (
            SELECT 1 FROM event_claims ec
            WHERE ec.event_id = e.id AND ec.user_id = ${user.id}
          )
          AND (
            CASE
              WHEN e.season_tag = 'Weekly' THEN (
                SELECT COUNT(*)::int FROM match_results mr
                WHERE mr.user_id = ${user.id}
                  AND mr.game_slug = e.game_slug
                  AND mr.created_at >= ${bounds.weekStart}
              ) >= 3
              ELSE (
                SELECT COUNT(*)::int FROM match_results mr
                WHERE mr.user_id = ${user.id}
                  AND mr.game_slug = e.game_slug
                  AND mr.created_at >= ${bounds.dayStart}
              ) >= 1
            END
          )
      `,
    ]);

    return NextResponse.json({
      friendRequests: Number(
        (reqRows[0] as { count: number } | undefined)?.count ?? 0,
      ),
      unreadMessages: Number(
        (msgRows[0] as { count: number } | undefined)?.count ?? 0,
      ),
      unreadNotifications: Number(
        (notifRows[0] as { count: number } | undefined)?.count ?? 0,
      ),
      claimableEvents: Number(
        (eventRows[0] as { count: number } | undefined)?.count ?? 0,
      ),
    });
  } catch (error) {
    console.error("Social badges error:", error);
    return NextResponse.json({
      friendRequests: 0,
      unreadMessages: 0,
      unreadNotifications: 0,
      claimableEvents: 0,
    });
  }
}
