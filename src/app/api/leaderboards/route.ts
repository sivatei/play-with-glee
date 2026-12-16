import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { calculateLevel, type LeaderboardEntry } from "@/types/progression";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get("tab") ?? "global";
    const currentUser = await getCurrentUser();
    const sql = getSql();

    if (tab === "game") {
      const gameSlug = searchParams.get("game") ?? "connect-four";
      const rows = (await sql`
        SELECT
          u.id AS user_id,
          u.player_id,
          u.username,
          u.avatar_id,
          u.equipped_title,
          u.equipped_frame,
          gr.rating,
          gr.matches_played,
          gr.wins
        FROM game_ratings gr
        JOIN users u ON u.id = gr.user_id
        WHERE gr.game_slug = ${gameSlug}
          AND u.profile_visibility <> 'private'
        ORDER BY gr.rating DESC, gr.wins DESC
        LIMIT 25
      `) as {
        user_id: string;
        player_id: string;
        username: string;
        avatar_id: string;
        equipped_title: string;
        equipped_frame: string;
        rating: number;
        matches_played: number;
        wins: number;
      }[];

      const entries: LeaderboardEntry[] = rows.map((r, index) => ({
        rank: index + 1,
        userId: String(r.user_id),
        playerId: String(r.player_id),
        username: String(r.username),
        avatarId: String(r.avatar_id || "spark"),
        equippedTitle: String(r.equipped_title || "Newcomer"),
        equippedFrame: String(r.equipped_frame || "none"),
        score: Number(r.rating),
        secondaryLabel: `${r.wins}W · ${r.matches_played} played`,
      }));

      return NextResponse.json({
        tab,
        currentUserId: currentUser?.id ?? null,
        entries,
      });
    }

    if (tab === "friends") {
      if (!currentUser) {
        return NextResponse.json({
          tab,
          requiresAuth: true,
          currentUserId: null,
          entries: [],
        });
      }

      const rows = (await sql`
        SELECT
          u.id AS user_id,
          u.player_id,
          u.username,
          u.avatar_id,
          u.equipped_title,
          u.equipped_frame,
          u.platform_points
        FROM users u
        WHERE u.id = ${currentUser.id}
           OR u.id IN (
             SELECT CASE
               WHEN f.requester_id = ${currentUser.id} THEN f.addressee_id
               ELSE f.requester_id
             END
             FROM friendships f
             WHERE f.status = 'accepted'
               AND (f.requester_id = ${currentUser.id} OR f.addressee_id = ${currentUser.id})
           )
        ORDER BY u.platform_points DESC, u.username ASC
        LIMIT 25
      `) as {
        user_id: string;
        player_id: string;
        username: string;
        avatar_id: string;
        equipped_title: string;
        equipped_frame: string;
        platform_points: number;
      }[];

      const entries: LeaderboardEntry[] = rows.map((r, index) => {
        const { level } = calculateLevel(Number(r.platform_points));
        return {
          rank: index + 1,
          userId: String(r.user_id),
          playerId: String(r.player_id),
          username: String(r.username),
          avatarId: String(r.avatar_id || "spark"),
          equippedTitle: String(r.equipped_title || "Newcomer"),
          equippedFrame: String(r.equipped_frame || "none"),
          score: Number(r.platform_points),
          secondaryLabel: `Level ${level}`,
        };
      });

      return NextResponse.json({
        tab,
        currentUserId: currentUser.id,
        entries,
      });
    }

    if (tab === "weekly") {
      const rows = (await sql`
        SELECT
          id AS user_id,
          player_id,
          username,
          avatar_id,
          equipped_title,
          equipped_frame,
          weekly_points,
          platform_points
        FROM users
        WHERE profile_visibility <> 'private'
        ORDER BY weekly_points DESC, platform_points DESC
        LIMIT 25
      `) as {
        user_id: string;
        player_id: string;
        username: string;
        avatar_id: string;
        equipped_title: string;
        equipped_frame: string;
        weekly_points: number;
        platform_points: number;
      }[];

      const entries: LeaderboardEntry[] = rows.map((r, index) => {
        const { level } = calculateLevel(Number(r.platform_points));
        return {
          rank: index + 1,
          userId: String(r.user_id),
          playerId: String(r.player_id),
          username: String(r.username),
          avatarId: String(r.avatar_id || "spark"),
          equippedTitle: String(r.equipped_title || "Newcomer"),
          equippedFrame: String(r.equipped_frame || "none"),
          score: Number(r.weekly_points),
          secondaryLabel: `Level ${level}`,
        };
      });

      return NextResponse.json({
        tab,
        currentUserId: currentUser?.id ?? null,
        entries,
      });
    }

    // Default: global
    const rows = (await sql`
      SELECT
        id AS user_id,
        player_id,
        username,
        avatar_id,
        equipped_title,
        equipped_frame,
        platform_points,
        wins
      FROM users
      WHERE profile_visibility <> 'private'
      ORDER BY platform_points DESC, wins DESC
      LIMIT 25
    `) as {
      user_id: string;
      player_id: string;
      username: string;
      avatar_id: string;
      equipped_title: string;
      equipped_frame: string;
      platform_points: number;
      wins: number;
    }[];

    const entries: LeaderboardEntry[] = rows.map((r, index) => {
      const { level } = calculateLevel(Number(r.platform_points));
      return {
        rank: index + 1,
        userId: String(r.user_id),
        playerId: String(r.player_id),
        username: String(r.username),
        avatarId: String(r.avatar_id || "spark"),
        equippedTitle: String(r.equipped_title || "Newcomer"),
        equippedFrame: String(r.equipped_frame || "none"),
        score: Number(r.platform_points),
        secondaryLabel: `Level ${level} · ${r.wins}W`,
      };
    });

    return NextResponse.json({
      tab: "global",
      currentUserId: currentUser?.id ?? null,
      entries,
    });
  } catch (error) {
    console.error("Load leaderboards error:", error);
    return NextResponse.json(
      { error: "Could not load leaderboards." },
      { status: 500 },
    );
  }
}
