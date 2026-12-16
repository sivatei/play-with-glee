import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  areAcceptedFriends,
  derivePresence,
  isBlockedBetween,
  sanitizeMessageBody,
} from "@/lib/social/friends";
import type { ConversationSummary, DirectMessageItem } from "@/types/social";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (user.accountStatus === "muted") {
      return NextResponse.json(
        { error: "Your account is currently muted by moderation." },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const withUserId = (searchParams.get("with") ?? "").trim();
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
          WHERE (dm.sender_id = ${user.id} AND dm.recipient_id = u.id)
             OR (dm.sender_id = u.id AND dm.recipient_id = ${user.id})
          ORDER BY dm.created_at DESC
          LIMIT 1
        ) AS last_message,
        (
          SELECT created_at FROM direct_messages dm
          WHERE (dm.sender_id = ${user.id} AND dm.recipient_id = u.id)
             OR (dm.sender_id = u.id AND dm.recipient_id = ${user.id})
          ORDER BY dm.created_at DESC
          LIMIT 1
        ) AS last_message_at,
        (
          SELECT COUNT(*)::integer FROM direct_messages dm
          WHERE dm.sender_id = u.id
            AND dm.recipient_id = ${user.id}
            AND dm.read_at IS NULL
        ) AS unread_count
      FROM friendships f
      JOIN users u
        ON u.id = CASE
          WHEN f.requester_id = ${user.id} THEN f.addressee_id
          ELSE f.requester_id
        END
      WHERE f.status = 'accepted'
        AND (f.requester_id = ${user.id} OR f.addressee_id = ${user.id})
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
        avatarId: String(r.avatar_id || "spark"),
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

    let messages: DirectMessageItem[] = [];
    if (
      withUserId &&
      conversations.some((c) => c.friend.userId === withUserId)
    ) {
      await sql`
        UPDATE direct_messages
        SET read_at = NOW()
        WHERE sender_id = ${withUserId}
          AND recipient_id = ${user.id}
          AND read_at IS NULL
      `;

      const msgRows = (await sql`
        SELECT id, sender_id, recipient_id, body, created_at, read_at
        FROM direct_messages
        WHERE (sender_id = ${user.id} AND recipient_id = ${withUserId})
           OR (sender_id = ${withUserId} AND recipient_id = ${user.id})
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

    return NextResponse.json({ conversations, messages });
  } catch (error) {
    console.error("Load messages error:", error);
    return NextResponse.json(
      { error: "Could not load messages." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (user.accountStatus === "muted") {
      return NextResponse.json(
        { error: "Your account is currently muted by moderation." },
        { status: 403 },
      );
    }

    const body = (await request.json()) as {
      recipientId?: string;
      text?: string;
    };
    const recipientId = (body.recipientId ?? "").trim();
    const cleanedText = sanitizeMessageBody(body.text ?? "");

    if (!recipientId || !cleanedText) {
      return NextResponse.json(
        { error: "Recipient and message text are required." },
        { status: 400 },
      );
    }

    if (await isBlockedBetween(user.id, recipientId)) {
      return NextResponse.json(
        { error: "Cannot message this player." },
        { status: 403 },
      );
    }
    if (!(await areAcceptedFriends(user.id, recipientId))) {
      return NextResponse.json(
        { error: "Private messages are restricted to accepted friends." },
        { status: 403 },
      );
    }

    const sql = getSql();
    const inserted = (await sql`
      INSERT INTO direct_messages (sender_id, recipient_id, body)
      VALUES (${user.id}, ${recipientId}, ${cleanedText})
      RETURNING id, sender_id, recipient_id, body, created_at, read_at
    `) as {
      id: string;
      sender_id: string;
      recipient_id: string;
      body: string;
      created_at: string | Date;
      read_at: string | Date | null;
    }[];

    const row = inserted[0];
    return NextResponse.json(
      {
        message: {
          id: String(row.id),
          senderId: String(row.sender_id),
          recipientId: String(row.recipient_id),
          body: String(row.body),
          createdAt: new Date(row.created_at).toISOString(),
          readAt: null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Send DM error:", error);
    return NextResponse.json(
      { error: "Could not send message." },
      { status: 500 },
    );
  }
}
