import { getSql } from "@/lib/db";
import type { PresenceStatus } from "@/types/social";

export function derivePresence(params: {
  inActiveRoom: boolean;
  lastActiveAt: string | Date | null;
}): PresenceStatus {
  if (params.inActiveRoom) {
    return "In-Game";
  }
  if (!params.lastActiveAt) {
    return "Offline";
  }
  const ageMs = Date.now() - new Date(params.lastActiveAt).getTime();
  return ageMs <= 2 * 60 * 1000 ? "Online" : "Offline";
}

export async function isBlockedBetween(
  userA: string,
  userB: string,
): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    SELECT 1
    FROM user_blocks
    WHERE (blocker_id = ${userA} AND blocked_id = ${userB})
       OR (blocker_id = ${userB} AND blocked_id = ${userA})
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function areAcceptedFriends(
  userA: string,
  userB: string,
): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    SELECT 1
    FROM friendships
    WHERE status = 'accepted'
      AND LEAST(requester_id, addressee_id) = LEAST(${userA}::uuid, ${userB}::uuid)
      AND GREATEST(requester_id, addressee_id) = GREATEST(${userA}::uuid, ${userB}::uuid)
    LIMIT 1
  `;
  return rows.length > 0;
}

const BLOCKED_WORDS = ["fuck", "shit", "bitch", "asshole"];

export function sanitizeMessageBody(raw: string): string {
  let text = raw.trim().replace(/\s+/g, " ").slice(0, 500);
  for (const word of BLOCKED_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    text = text.replace(regex, "****");
  }
  return text;
}
