import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import type { NotificationItem } from "@/types/social";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const rows = (await sql`
      SELECT id, type, title, body, link_url, is_read, created_at
      FROM notifications
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 30
    `) as {
      id: string;
      type: NotificationItem["type"];
      title: string;
      body: string;
      link_url: string | null;
      is_read: boolean;
      created_at: string | Date;
    }[];

    const notifications: NotificationItem[] = rows.map((r) => ({
      id: String(r.id),
      type: r.type,
      title: String(r.title),
      body: String(r.body),
      linkUrl: r.link_url ? String(r.link_url) : null,
      isRead: Boolean(r.is_read),
      createdAt: new Date(r.created_at).toISOString(),
    }));

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error("Load notifications error:", error);
    return NextResponse.json(
      { error: "Could not load notifications." },
      { status: 500 },
    );
  }
}
