import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { createVerificationLink } from "@/lib/auth/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { identifier?: string };
    const identifier = (body.identifier ?? "").trim();

    if (!identifier) {
      return NextResponse.json(
        { error: "Please enter your email or Player ID." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const rows = await sql`
      SELECT id, email, player_id
      FROM users
      WHERE LOWER(email) = ${identifier.toLowerCase()}
         OR UPPER(player_id) = ${identifier.toUpperCase()}
      LIMIT 1
    `;

    const userRow = rows[0] as
      | { id: string; email: string; player_id: string }
      | undefined;

    let devResetUrl: string | undefined;
    if (userRow) {
      const result = await createVerificationLink({
        userId: userRow.id,
        email: userRow.email,
        playerId: userRow.player_id,
        purpose: "password_reset",
        requestUrl: request.url,
      });
      devResetUrl = result.devPreviewUrl;
    }

    // Generic response prevents account enumeration.
    return NextResponse.json({
      ok: true,
      message:
        "If an account matches that email or Player ID, a password reset link has been sent.",
      devResetUrl: devResetUrl ?? null,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Could not process password recovery request." },
      { status: 500 },
    );
  }
}
