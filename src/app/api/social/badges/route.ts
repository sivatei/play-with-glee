import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        friendRequests: 0,
        unreadMessages: 0,
        unreadNotifications: 0,
      });
    }

    const sql = getSql();
    const [reqRows, msgRows, notifRows] = await Promise.all([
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
    });
  } catch (error) {
    console.error("Social badges error:", error);
    return NextResponse.json({
      friendRequests: 0,
      unreadMessages: 0,
      unreadNotifications: 0,
    });
  }
}
