import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { token?: string };
    const rawToken = (body.token ?? "").trim();

    if (!rawToken) {
      return NextResponse.json(
        { error: "Verification token is required." },
        { status: 400 },
      );
    }

    const tokenHash = hashToken(rawToken);
    const sql = getSql();

    const rows = await sql`
      SELECT id, user_id
      FROM verification_tokens
      WHERE token_hash = ${tokenHash}
        AND purpose = 'email_verify'
        AND used_at IS NULL
        AND expires_at > NOW()
      LIMIT 1
    `;

    const tokenRow = rows[0] as { id: string; user_id: string } | undefined;
    if (!tokenRow) {
      return NextResponse.json(
        { error: "This verification link is invalid or has expired." },
        { status: 400 },
      );
    }

    await sql`
      UPDATE users
      SET email_verified = TRUE, updated_at = NOW()
      WHERE id = ${tokenRow.user_id}
    `;

    await sql`
      UPDATE verification_tokens
      SET used_at = NOW()
      WHERE id = ${tokenRow.id}
    `;

    return NextResponse.json({
      ok: true,
      message: "Your email has been verified!",
    });
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json(
      { error: "Could not verify email." },
      { status: 500 },
    );
  }
}
