import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { derivePresence } from "@/lib/social/friends";
import type {
  FriendRequestItem,
  RecentlyPlayedItem,
  SocialPlayerSummary,
} from "@/types/social";

export const dynamic = "force-dynamic";

interface RawFriendRow {
  friendship_id: string;
  requester_id: string;
  addressee_id: string;
  status: "pending" | "accepted";
  created_at: string | Date;
  other_id: string;
  player_id: string;
  username: string;
  avatar_id: string;
  last_active_at: string | Date | null;
  in_active_room: boolean;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();

    const rows = (await sql`
      SELECT
        f.id AS friendship_id,
        f.requester_id,
        f.addressee_id,
        f.status,
        f.created_at,
        u.id AS other_id,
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
      FROM friendships f
      JOIN users u
        ON u.id = CASE
          WHEN f.requester_id = ${user.id} THEN f.addressee_id
          ELSE f.requester_id
        END
      WHERE f.requester_id = ${user.id} OR f.addressee_id = ${user.id}
      ORDER BY f.updated_at DESC
    `) as RawFriendRow[];

    const friends: SocialPlayerSummary[] = [];
    const incomingRequests: FriendRequestItem[] = [];
    const outgoingRequests: FriendRequestItem[] = [];
    const relatedUserIds = new Set<string>([user.id]);

    for (const r of rows) {
      relatedUserIds.add(String(r.other_id));
      const summary: SocialPlayerSummary = {
        userId: String(r.other_id),
        playerId: String(r.player_id),
        username: String(r.username),
        avatarId: String(r.avatar_id || "spark"),
        presence: derivePresence({
          inActiveRoom: Boolean(r.in_active_room),
          lastActiveAt: r.last_active_at,
        }),
      };

      if (r.status === "accepted") {
        friends.push(summary);
      } else if (r.addressee_id === user.id) {
        incomingRequests.push({
          friendshipId: String(r.friendship_id),
          direction: "incoming",
          user: summary,
          createdAt: new Date(r.created_at).toISOString(),
        });
      } else {
        outgoingRequests.push({
          friendshipId: String(r.friendship_id),
          direction: "outgoing",
          user: summary,
          createdAt: new Date(r.created_at).toISOString(),
        });
      }
    }

    const blockedRows = (await sql`
      SELECT u.id AS user_id, u.player_id, u.username, u.avatar_id
      FROM user_blocks b
      JOIN users u ON u.id = b.blocked_id
      WHERE b.blocker_id = ${user.id}
      ORDER BY b.created_at DESC
    `) as {
      user_id: string;
      player_id: string;
      username: string;
      avatar_id: string;
    }[];

    const blockedSet = new Set(blockedRows.map((b) => String(b.user_id)));

    const recentRows = (await sql`
      SELECT DISTINCT ON (u.id)
        u.id AS user_id,
        u.player_id,
        u.username,
        u.avatar_id,
        u.last_active_at,
        r.game_slug AS last_game_slug,
        r.updated_at AS last_played_at,
        EXISTS (
          SELECT 1
          FROM room_players rp_act
          JOIN rooms r_act ON r_act.id = rp_act.room_id
          WHERE rp_act.user_id = u.id
            AND r_act.status IN ('lobby', 'playing')
            AND rp_act.last_seen_at > NOW() - INTERVAL '25 seconds'
        ) AS in_active_room
      FROM room_players rp_me
      JOIN room_players rp_other
        ON rp_other.room_id = rp_me.room_id
       AND rp_other.user_id <> ${user.id}
      JOIN rooms r ON r.id = rp_me.room_id
      JOIN users u ON u.id = rp_other.user_id
      WHERE rp_me.user_id = ${user.id}
      ORDER BY u.id, r.updated_at DESC
      LIMIT 12
    `) as {
      user_id: string;
      player_id: string;
      username: string;
      avatar_id: string;
      last_active_at: string | Date | null;
      last_game_slug: string;
      last_played_at: string | Date;
      in_active_room: boolean;
    }[];

    const recentlyPlayedWith: RecentlyPlayedItem[] = recentRows
      .filter(
        (r) =>
          !relatedUserIds.has(String(r.user_id)) &&
          !blockedSet.has(String(r.user_id)),
      )
      .map((r) => ({
        user: {
          userId: String(r.user_id),
          playerId: String(r.player_id),
          username: String(r.username),
          avatarId: String(r.avatar_id || "spark"),
          presence: derivePresence({
            inActiveRoom: Boolean(r.in_active_room),
            lastActiveAt: r.last_active_at,
          }),
        },
        lastGameSlug: String(r.last_game_slug),
        lastPlayedAt: new Date(r.last_played_at).toISOString(),
      }));

    const blockedUsers: SocialPlayerSummary[] = blockedRows.map((b) => ({
      userId: String(b.user_id),
      playerId: String(b.player_id),
      username: String(b.username),
      avatarId: String(b.avatar_id || "spark"),
      presence: "Offline",
    }));

    return NextResponse.json({
      friends,
      incomingRequests,
      outgoingRequests,
      recentlyPlayedWith,
      blockedUsers,
    });
  } catch (error) {
    console.error("Load friends error:", error);
    return NextResponse.json(
      { error: "Could not load friends." },
      { status: 500 },
    );
  }
}
