import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      reportedUserId?: string;
      context?: string;
      reason?: string;
      details?: string;
    };

    const reportedUserId = (body.reportedUserId ?? "").trim();
    const context = (body.context ?? "general").trim().slice(0, 32);
    const reason = (body.reason ?? "Inappropriate behavior").trim().slice(0, 80);
    const details = (body.details ?? "").trim().slice(0, 400);

    if (!reportedUserId || reportedUserId === user.id) {
      return NextResponse.json(
        { error: "Invalid player to report." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      INSERT INTO safety_reports (reporter_id, reported_user_id, context, reason, details)
      VALUES (${user.id}, ${reportedUserId}, ${context}, ${reason}, ${details})
    `;

    return NextResponse.json({
      ok: true,
      message: "Report submitted for review. Thank you for keeping Play With Glee safe.",
    });
  } catch (error) {
    console.error("Submit report error:", error);
    return NextResponse.json(
      { error: "Could not submit report." },
      { status: 500 },
    );
  }
}
