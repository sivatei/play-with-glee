import { getSql } from "@/lib/db";
import { derivePresence } from "@/lib/social/friends";
import type { ConversationSummary, DirectMessageItem } from "@/types/social";

export async function loadMessagesData(
  userId: string,
  requestedWithUserId?: string | null,
): Promise<{
  conversations: ConversationSummary[];
  selectedFriendId: string | null;
  messages: DirectMessageItem[];
}> {
  const sql = getSql();

  const friendRows = (await sql`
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
      ) AS in_active_room,
      (
        SELECT body FROM direct_messages dm
        WHERE (dm.sender_id = ${userId} AND dm.recipient_id = u.id)
           OR (dm.sender_id = u.id AND dm.recipient_id = ${userId})
        ORDER BY dm.created_at DESC
        LIMIT 1
      ) AS last_message,
      (
        SELECT created_at FROM direct_messages dm
        WHERE (dm.sender_id = ${userId} AND dm.recipient_id = u.id)
           OR (dm.sender_id = u.id AND dm.recipient_id = ${userId})
        ORDER BY dm.created_at DESC
        LIMIT 1
      ) AS last_message_at,
      (
        SELECT COUNT(*)::integer FROM direct_messages dm
        WHERE dm.sender_id = u.id
          AND dm.recipient_id = ${userId}
          AND dm.read_at IS NULL
      ) AS unread_count
    FROM friendships f
    JOIN users u
      ON u.id = CASE
        WHEN f.requester_id = ${userId} THEN f.addressee_id
        ELSE f.requester_id
      END
    WHERE f.status = 'accepted'
      AND (f.requester_id = ${userId} OR f.addressee_id = ${userId})
    ORDER BY last_message_at DESC NULLS LAST, u.username ASC
  `) as {
    user_id: string;
    player_id: string;
    username: string;
    avatar_id: string;
    last_active_at: string | Date | null;
    in_active_room: boolean;
    last_message: string | null;
    last_message_at: string | Date | null;
    unread_count: number;
  }[];

  const conversations: ConversationSummary[] = friendRows.map((r) => ({
    friend: {
      userId: String(r.user_id),
      playerId: String(r.player_id),
      username: String(r.username),
      avatarId: String(r.avatar_id || "owl"),
      presence: derivePresence({
        inActiveRoom: Boolean(r.in_active_room),
        lastActiveAt: r.last_active_at,
      }),
    },
    lastMessage: r.last_message ? String(r.last_message) : null,
    lastMessageAt: r.last_message_at
      ? new Date(r.last_message_at).toISOString()
      : null,
    unreadCount: Number(r.unread_count || 0),
  }));

  const cleanedWith = (requestedWithUserId ?? "").trim();
  const selectedFriendId =
    cleanedWith && conversations.some((c) => c.friend.userId === cleanedWith)
      ? cleanedWith
      : (conversations[0]?.friend.userId ?? null);

  let messages: DirectMessageItem[] = [];
  if (selectedFriendId) {
    await sql`
      UPDATE direct_messages
      SET read_at = NOW()
      WHERE sender_id = ${selectedFriendId}
        AND recipient_id = ${userId}
        AND read_at IS NULL
    `;

    const msgRows = (await sql`
      SELECT id, sender_id, recipient_id, body, created_at, read_at
      FROM direct_messages
      WHERE (sender_id = ${userId} AND recipient_id = ${selectedFriendId})
         OR (sender_id = ${selectedFriendId} AND recipient_id = ${userId})
      ORDER BY created_at ASC
      LIMIT 80
    `) as {
      id: string;
      sender_id: string;
      recipient_id: string;
      body: string;
      created_at: string | Date;
      read_at: string | Date | null;
    }[];

    messages = msgRows.map((m) => ({
      id: String(m.id),
      senderId: String(m.sender_id),
      recipientId: String(m.recipient_id),
      body: String(m.body),
      createdAt: new Date(m.created_at).toISOString(),
      readAt: m.read_at ? new Date(m.read_at).toISOString() : null,
    }));
  }

  return { conversations, selectedFriendId, messages };
}
