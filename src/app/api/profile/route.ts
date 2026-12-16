import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  getCurrentUser,
  toPublicUser,
  type DbUserRow,
} from "@/lib/auth/session";
import { isValidUsername } from "@/lib/auth/validation";
import { STARTER_AVATARS } from "@/types/auth";

const ALLOWED_VISIBILITIES = new Set(["public", "friends", "private"]);
const ALLOWED_AVATARS = new Set<string>(STARTER_AVATARS.map((a) => a.id));

export async function PATCH(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      username?: string;
      bio?: string;
      avatarId?: string;
      favoriteGame?: string;
      profileVisibility?: string;
    };

    const nextUsername = (body.username ?? currentUser.username).trim();
    const nextBio = (body.bio ?? currentUser.bio).trim().slice(0, 240);
    const nextAvatarId =
      body.avatarId && ALLOWED_AVATARS.has(body.avatarId)
        ? body.avatarId
        : currentUser.avatarId;
    const nextFavoriteGame = (
      body.favoriteGame ?? currentUser.favoriteGame
    )
      .trim()
      .slice(0, 48);
    const nextVisibility =
      body.profileVisibility && ALLOWED_VISIBILITIES.has(body.profileVisibility)
        ? body.profileVisibility
        : currentUser.profileVisibility;

    if (!isValidUsername(nextUsername)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–24 characters using letters, numbers, or underscores.",
        },
        { status: 400 },
      );
    }

    const sql = getSql();

    if (nextUsername.toLowerCase() !== currentUser.username.toLowerCase()) {
      const taken = await sql`
        SELECT id
        FROM users
        WHERE LOWER(username) = ${nextUsername.toLowerCase()}
          AND id <> ${currentUser.id}
        LIMIT 1
      `;
      if (taken.length > 0) {
        return NextResponse.json(
          { error: "That username is already taken." },
          { status: 409 },
        );
      }
    }

    const updated = await sql`
      UPDATE users
      SET
        username = ${nextUsername},
        bio = ${nextBio},
        avatar_id = ${nextAvatarId},
        favorite_game = ${nextFavoriteGame || "Sudoku"},
        profile_visibility = ${nextVisibility},
        updated_at = NOW()
      WHERE id = ${currentUser.id}
      RETURNING
        id, player_id, email, username, email_verified, avatar_id, bio,
        profile_visibility, games_played, wins, losses, favorite_game,
        equipped_frame, equipped_title, equipped_bg, created_at
    `;

    const row = updated[0] as DbUserRow | undefined;
    if (!row) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user: toPublicUser(row) });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Could not update profile." },
      { status: 500 },
    );
  }
}
