import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { createVerificationLink } from "@/lib/auth/email";
import { hashPassword } from "@/lib/auth/password";
import {
  createSession,
  toPublicUser,
  type DbUserRow,
} from "@/lib/auth/session";
import { generatePlayerId } from "@/lib/auth/tokens";
import {
  isValidEmail,
  isValidPassword,
  isValidUsername,
  normalizeEmail,
} from "@/lib/auth/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      username?: string;
      password?: string;
    };

    const email = normalizeEmail(body.email ?? "");
    const username = (body.username ?? "").trim();
    const password = body.password ?? "";

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    if (!isValidUsername(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–24 characters using letters, numbers, or underscores.",
        },
        { status: 400 },
      );
    }
    if (!isValidPassword(password)) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const existing = await sql`
      SELECT id, email, username
      FROM users
      WHERE LOWER(email) = ${email} OR LOWER(username) = ${username.toLowerCase()}
      LIMIT 1
    `;

    if (existing.length > 0) {
      const match = existing[0] as { email: string; username: string };
      if (match.email.toLowerCase() === email) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { error: "That username is already taken." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    let createdUser: DbUserRow | undefined;
    for (let attempt = 0; attempt < 5; attempt++) {
      const playerId = generatePlayerId();
      try {
        const inserted = await sql`
          INSERT INTO users (player_id, email, username, password_hash)
          VALUES (${playerId}, ${email}, ${username}, ${passwordHash})
          RETURNING
            id, player_id, email, username, email_verified, avatar_id, bio,
            profile_visibility, games_played, wins, losses, favorite_game, created_at
        `;
        createdUser = inserted[0] as DbUserRow | undefined;
        break;
      } catch (err) {
        const pgErr = err as { code?: string; constraint?: string };
        if (pgErr.code === "23505" && pgErr.constraint?.includes("player_id")) {
          continue;
        }
        throw err;
      }
    }

    if (!createdUser) {
      return NextResponse.json(
        { error: "Could not allocate a unique Player ID. Please try again." },
        { status: 500 },
      );
    }

    await createSession(createdUser.id);
    const { devPreviewUrl } = await createVerificationLink({
      userId: createdUser.id,
      email: createdUser.email,
      playerId: createdUser.player_id,
      purpose: "email_verify",
      requestUrl: request.url,
    });

    return NextResponse.json(
      {
        user: toPublicUser(createdUser),
        devVerificationUrl: devPreviewUrl ?? null,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 },
    );
  }
}
