import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  generateUniquePlayerId,
  OAUTH_PENDING_COOKIE,
  verifySignedPayload,
  type PendingOAuthPayload,
} from "@/lib/auth/oauth";
import {
  createSession,
  toPublicUser,
  type DbUserRow,
} from "@/lib/auth/session";
import { isValidUsername } from "@/lib/auth/validation";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(OAUTH_PENDING_COOKIE)?.value;
    if (!rawToken) {
      return NextResponse.json(
        { error: "Sign-in session expired. Please try Google or Facebook again." },
        { status: 401 },
      );
    }

    const pending = verifySignedPayload<PendingOAuthPayload>(rawToken);
    if (!pending || pending.exp < Date.now()) {
      cookieStore.delete(OAUTH_PENDING_COOKIE);
      return NextResponse.json(
        { error: "Sign-in session expired. Please try Google or Facebook again." },
        { status: 401 },
      );
    }

    const body = (await request.json()) as { username?: string };
    const username = (body.username ?? "").trim();

    if (!isValidUsername(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–24 characters using letters, numbers, or underscores.",
        },
        { status: 400 },
      );
    }

    const sql = getSql();
    const existingUsername = await sql`
      SELECT id FROM users WHERE LOWER(username) = ${username.toLowerCase()} LIMIT 1
    `;
    if (existingUsername.length > 0) {
      return NextResponse.json(
        { error: "That username is already taken. Please choose another." },
        { status: 409 },
      );
    }

    const playerId = await generateUniquePlayerId();
    const passwordHash = `oauth:${pending.provider}:${pending.providerId}`;

    const inserted = await sql`
      INSERT INTO users (
        player_id,
        email,
        username,
        password_hash,
        email_verified,
        avatar_id
      )
      VALUES (
        ${playerId},
        ${pending.email},
        ${username},
        ${passwordHash},
        TRUE,
        'owl'
      )
      RETURNING
        id, player_id, email, username, email_verified, avatar_id, bio,
        profile_visibility, role, account_status, games_played, wins, losses,
        favorite_game, equipped_frame, equipped_title, equipped_bg, created_at
    `;

    const row = inserted[0] as DbUserRow | undefined;
    if (!row) {
      return NextResponse.json(
        { error: "Could not complete account setup." },
        { status: 500 },
      );
    }

    cookieStore.delete(OAUTH_PENDING_COOKIE);
    await createSession(String(row.id));

    return NextResponse.json({ user: toPublicUser(row) }, { status: 201 });
  } catch (error) {
    console.error("OAuth complete error:", error);
    return NextResponse.json(
      { error: "Could not complete account setup. Please try again." },
      { status: 500 },
    );
  }
}
