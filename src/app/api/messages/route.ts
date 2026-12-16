import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  areAcceptedFriends,
  isBlockedBetween,
  sanitizeMessageBody,
} from "@/lib/social/friends";
import { loadMessagesData } from "@/lib/social/messages";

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
    const data = await loadMessagesData(user.id, withUserId || null);

    return NextResponse.json({
      conversations: data.conversations,
      messages: data.messages,
    });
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
