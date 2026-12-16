import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  toPublicUser,
  type DbUserRow,
} from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = (body.identifier ?? "").trim();
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your email/username/Player ID and password." },
        { status: 400 },
      );
    }

    const normalized = identifier.toLowerCase();
    const normalizedPlayerId = identifier.toUpperCase();

    const sql = getSql();
    const rows = await sql`
      SELECT
        id, player_id, email, username, password_hash, email_verified,
        avatar_id, bio, profile_visibility, role, account_status, games_played, wins, losses,
        favorite_game, equipped_frame, equipped_title, equipped_bg, created_at
      FROM users
      WHERE LOWER(email) = ${normalized}
         OR LOWER(username) = ${normalized}
         OR UPPER(player_id) = ${normalizedPlayerId}
      LIMIT 1
    `;

    const row = rows[0] as (DbUserRow & { password_hash: string }) | undefined;
    if (!row) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 },
      );
    }

    if (row.account_status === "suspended") {
      return NextResponse.json(
        { error: "This account has been suspended by moderation." },
        { status: 403 },
      );
    }

    await createSession(row.id);

    return NextResponse.json({ user: toPublicUser(row) });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 },
    );
  }
}
