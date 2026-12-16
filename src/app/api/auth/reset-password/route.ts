import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { destroyAllUserSessions } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/tokens";
import { isValidPassword } from "@/lib/auth/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      password?: string;
    };

    const rawToken = (body.token ?? "").trim();
    const newPassword = body.password ?? "";

    if (!rawToken) {
      return NextResponse.json(
        { error: "Reset token is required." },
        { status: 400 },
      );
    }
    if (!isValidPassword(newPassword)) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 },
      );
    }

    const tokenHash = hashToken(rawToken);
    const sql = getSql();

    const rows = await sql`
      SELECT id, user_id
      FROM verification_tokens
      WHERE token_hash = ${tokenHash}
        AND purpose = 'password_reset'
        AND used_at IS NULL
        AND expires_at > NOW()
      LIMIT 1
    `;

    const tokenRow = rows[0] as { id: string; user_id: string } | undefined;
    if (!tokenRow) {
      return NextResponse.json(
        { error: "This password reset link is invalid or has expired." },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(newPassword);

    await sql`
      UPDATE users
      SET password_hash = ${passwordHash}, updated_at = NOW()
      WHERE id = ${tokenRow.user_id}
    `;

    await sql`
      UPDATE verification_tokens
      SET used_at = NOW()
      WHERE id = ${tokenRow.id}
    `;

    await destroyAllUserSessions(tokenRow.user_id);

    return NextResponse.json({
      ok: true,
      message: "Password updated! You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Could not reset password." },
      { status: 500 },
    );
  }
}
