import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import type {
  AccountStatus,
  ProfileVisibility,
  PublicUser,
  UserRole,
} from "@/types/auth";
import { generateToken, hashToken } from "./tokens";

export const SESSION_COOKIE_NAME = "pwg_session";
const SESSION_DURATION_DAYS = 14;

export interface DbUserRow {
  id: string;
  player_id: string;
  email: string;
  username: string;
  email_verified: boolean;
  avatar_id: string;
  bio: string;
  profile_visibility: string;
  role?: string;
  account_status?: string;
  games_played: number;
  wins: number;
  losses: number;
  favorite_game: string;
  equipped_frame?: string;
  equipped_title?: string;
  equipped_bg?: string;
  created_at: string | Date;
}

export function toPublicUser(row: DbUserRow): PublicUser {
  const visibility = (
    row.profile_visibility === "friends" || row.profile_visibility === "private"
      ? row.profile_visibility
      : "public"
  ) as ProfileVisibility;

  const role = (
    row.role === "moderator" || row.role === "admin" ? row.role : "player"
  ) as UserRole;
  const accountStatus = (
    row.account_status === "muted" || row.account_status === "suspended"
      ? row.account_status
      : "active"
  ) as AccountStatus;

  return {
    id: String(row.id),
    playerId: String(row.player_id),
    email: String(row.email),
    username: String(row.username),
    emailVerified: Boolean(row.email_verified),
    avatarId: String(row.avatar_id || "spark"),
    bio: String(row.bio || ""),
    profileVisibility: visibility,
    role,
    accountStatus,
    gamesPlayed: Number(row.games_played || 0),
    wins: Number(row.wins || 0),
    losses: Number(row.losses || 0),
    favoriteGame: String(row.favorite_game || "Sudoku"),
    equippedFrame: row.equipped_frame ? String(row.equipped_frame) : "none",
    equippedTitle: row.equipped_title ? String(row.equipped_title) : "Newcomer",
    equippedBg: row.equipped_bg ? String(row.equipped_bg) : "default",
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createSession(userId: string): Promise<void> {
  const sql = getSql();
  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000,
  );

  await sql`
    INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const tokenHash = hashToken(rawToken);
  const sql = getSql();
  const rows = await sql`
    SELECT
      u.id,
      u.player_id,
      u.email,
      u.username,
      u.email_verified,
      u.avatar_id,
      u.bio,
      u.profile_visibility,
      u.role,
      u.account_status,
      u.games_played,
      u.wins,
      u.losses,
      u.favorite_game,
      u.equipped_frame,
      u.equipped_title,
      u.equipped_bg,
      u.created_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
    LIMIT 1
  `;

  const row = rows[0] as DbUserRow | undefined;
  if (!row || row.account_status === "suspended") {
    return null;
  }

  try {
    await sql`
      UPDATE users
      SET last_active_at = NOW()
      WHERE id = ${row.id}
        AND last_active_at < NOW() - INTERVAL '30 seconds'
    `;
  } catch {
    // Presence heartbeat failure should not block auth
  }

  return toPublicUser(row);
}

/**
 * Server-component guard for protected pages.
 * Redirects unauthenticated visitors to `/login?next=<path>`.
 */
export async function requireUser(nextPath = "/profile"): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    const sql = getSql();
    await sql`DELETE FROM sessions WHERE token_hash = ${tokenHash}`;
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function destroyAllUserSessions(userId: string): Promise<void> {
  const sql = getSql();
  await sql`DELETE FROM sessions WHERE user_id = ${userId}`;
}
