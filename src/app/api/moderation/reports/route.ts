import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const isModerator = user.role === "moderator" || user.role === "admin";

    if (!isModerator) {
      const adminCountRows = (await sql`
        SELECT COUNT(*)::integer AS cnt
        FROM users
        WHERE role IN ('moderator', 'admin')
      `) as { cnt: number }[];
      const canBootstrapAdmin = Number(adminCountRows[0]?.cnt ?? 0) === 0;

      return NextResponse.json({
        isModerator: false,
        canBootstrapAdmin,
        reports: [],
      });
    }

    const rows = (await sql`
      SELECT
        sr.id,
        sr.context,
        sr.reason,
        sr.details,
        sr.status,
        sr.moderator_note,
        sr.created_at,
        sr.resolved_at,
        rep.id AS reporter_id,
        rep.username AS reporter_username,
        rep.player_id AS reporter_player_id,
        tgt.id AS reported_user_id,
        tgt.username AS reported_username,
        tgt.player_id AS reported_player_id,
        tgt.account_status AS reported_account_status
      FROM safety_reports sr
      JOIN users rep ON rep.id = sr.reporter_id
      JOIN users tgt ON tgt.id = sr.reported_user_id
      ORDER BY
        CASE WHEN sr.status = 'open' THEN 0 ELSE 1 END,
        sr.created_at DESC
      LIMIT 50
    `) as {
      id: string;
      context: string;
      reason: string;
      details: string;
      status: string;
      moderator_note: string;
      created_at: string | Date;
      resolved_at: string | Date | null;
      reporter_id: string;
      reporter_username: string;
      reporter_player_id: string;
      reported_user_id: string;
      reported_username: string;
      reported_player_id: string;
      reported_account_status: string;
    }[];

    return NextResponse.json({
      isModerator: true,
      canBootstrapAdmin: false,
      reports: rows.map((r) => ({
        id: String(r.id),
        context: String(r.context),
        reason: String(r.reason),
        details: String(r.details),
        status: String(r.status),
        moderatorNote: String(r.moderator_note || ""),
        createdAt: new Date(r.created_at).toISOString(),
        resolvedAt: r.resolved_at ? new Date(r.resolved_at).toISOString() : null,
        reporter: {
          userId: String(r.reporter_id),
          username: String(r.reporter_username),
          playerId: String(r.reporter_player_id),
        },
        reported: {
          userId: String(r.reported_user_id),
          username: String(r.reported_username),
          playerId: String(r.reported_player_id),
          accountStatus: String(r.reported_account_status),
        },
      })),
    });
  } catch (error) {
    console.error("Load moderation reports error:", error);
    return NextResponse.json(
      { error: "Could not load moderation queue." },
      { status: 500 },
    );
  }
}
