import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { derivePresence } from "@/lib/social/friends";
import type { SocialPlayerSummary } from "@/types/social";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") ?? "").trim();
    if (query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const pattern = `%${query}%`;
    const sql = getSql();

    const rows = (await sql`
      SELECT
        u.id AS user_id,
        u.player_id,
        u.username,
        u.avatar_id,
        u.last_active_at,
        EXISTS (
          SELECT 1
          FROM room_players rp
          JOIN rooms r ON r.id = rp.room_id
          WHERE rp.user_id = u.id
            AND r.status IN ('lobby', 'playing')
            AND rp.last_seen_at > NOW() - INTERVAL '25 seconds'
        ) AS in_active_room
      FROM users u
      WHERE u.id <> ${user.id}
        AND (u.username ILIKE ${pattern} OR u.player_id ILIKE ${pattern})
        AND NOT EXISTS (
          SELECT 1 FROM user_blocks b
          WHERE (b.blocker_id = ${user.id} AND b.blocked_id = u.id)
             OR (b.blocker_id = u.id AND b.blocked_id = ${user.id})
        )
      ORDER BY u.username ASC
      LIMIT 10
    `) as {
      user_id: string;
      player_id: string;
      username: string;
      avatar_id: string;
      last_active_at: string | Date | null;
      in_active_room: boolean;
    }[];

    const results: SocialPlayerSummary[] = rows.map((r) => ({
      userId: String(r.user_id),
      playerId: String(r.player_id),
      username: String(r.username),
      avatarId: String(r.avatar_id || "spark"),
      presence: derivePresence({
        inActiveRoom: Boolean(r.in_active_room),
        lastActiveAt: r.last_active_at,
      }),
    }));

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search users error:", error);
    return NextResponse.json(
      { error: "Could not search players." },
      { status: 500 },
    );
  }
}
