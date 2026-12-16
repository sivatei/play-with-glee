import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { destroyAllUserSessions, getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (user.role !== "moderator" && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = (await request.json()) as {
      reportId?: string;
      reportStatus?: "reviewed" | "resolved" | "dismissed";
      accountAction?: "none" | "mute" | "suspend" | "restore";
      moderatorNote?: string;
    };

    const reportId = (body.reportId ?? "").trim();
    const reportStatus = body.reportStatus ?? "resolved";
    const accountAction = body.accountAction ?? "none";
    const note = (body.moderatorNote ?? "").trim().slice(0, 300);

    if (!reportId) {
      return NextResponse.json(
        { error: "reportId is required." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const updated = (await sql`
      UPDATE safety_reports
      SET
        status = ${reportStatus},
        moderator_note = ${note},
        resolved_by = ${user.id},
        resolved_at = NOW()
      WHERE id = ${reportId}
      RETURNING reported_user_id
    `) as { reported_user_id: string }[];

    const targetUserId = updated[0]?.reported_user_id;
    if (!targetUserId) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404 },
      );
    }

    if (accountAction !== "none" && targetUserId !== user.id) {
      const nextStatus =
        accountAction === "mute"
          ? "muted"
          : accountAction === "suspend"
            ? "suspended"
            : "active";

      await sql`
        UPDATE users
        SET account_status = ${nextStatus}, updated_at = NOW()
        WHERE id = ${targetUserId}
      `;

      if (nextStatus === "suspended") {
        await destroyAllUserSessions(targetUserId);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Moderation action error:", error);
    return NextResponse.json(
      { error: "Could not apply moderation action." },
      { status: 500 },
    );
  }
}
