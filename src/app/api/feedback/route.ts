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
      category?: string;
      message?: string;
    };
    const category = (body.category ?? "General Feedback").trim().slice(0, 60);
    const message = (body.message ?? "").trim().slice(0, 600);

    if (message.length < 5) {
      return NextResponse.json(
        { error: "Please enter at least 5 characters of feedback." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      INSERT INTO safety_reports (
        reporter_id,
        reported_user_id,
        context,
        reason,
        details
      )
      VALUES (
        ${user.id},
        ${user.id},
        'feedback',
        ${category || "General Feedback"},
        ${message}
      )
    `;

    return NextResponse.json({
      ok: true,
      message: "Thanks! Your feedback has been submitted.",
    });
  } catch (error) {
    console.error("Submit feedback error:", error);
    return NextResponse.json(
      { error: "Could not submit feedback." },
      { status: 500 },
    );
  }
}
