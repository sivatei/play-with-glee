import { getSql } from "@/lib/db";
import {
  ACHIEVEMENTS,
  COSMETICS,
  calculateLevel,
  type GameRatingEntry,
  type ProgressionSummary,
} from "@/types/progression";

const BASE_RATING = 1000;
const ELO_K = 32;

async function unlockAchievement(
  userId: string,
  achievementKey: string,
): Promise<number> {
  const def = ACHIEVEMENTS.find((a) => a.key === achievementKey);
  if (!def) return 0;

  const sql = getSql();
  const inserted = await sql`
    INSERT INTO user_achievements (user_id, achievement_key)
    VALUES (${userId}, ${achievementKey})
    ON CONFLICT DO NOTHING
    RETURNING achievement_key
  `;

  if (inserted.length === 0) {
    return 0;
  }

  await sql`
    INSERT INTO notifications (user_id, type, title, body, link_url)
    VALUES (
      ${userId},
      'achievement',
      ${`Achievement Unlocked: ${def.emoji} ${def.title}`},
      ${`${def.description} (+${def.pointsReward} Platform Points)`},
      '/profile'
    )
  `;

  return def.pointsReward;
}

async function unlockCosmetic(userId: string, cosmeticKey: string) {
  const sql = getSql();
  await sql`
    INSERT INTO user_cosmetics (user_id, cosmetic_key)
    VALUES (${userId}, ${cosmeticKey})
    ON CONFLICT DO NOTHING
  `;
}

/**
 * Awards Platform Points, updates win streaks, and evaluates Achievements + Cosmetics.
 * Anti-farming guard: matches with fewer than 2 moves earn 0 points.
 */
export async function awardMatchProgression(params: {
  userId: string;
  gameSlug: string;
  mode: string;
  outcome: "win" | "loss" | "draw" | "completed";
  movesCount: number;
}): Promise<void> {
  const sql = getSql();

  const basePoints =
    params.movesCount < 2
      ? 0
      : params.outcome === "win" || params.outcome === "completed"
        ? 35
        : params.outcome === "draw"
          ? 20
          : 15;

  const userRows = (await sql`
    SELECT platform_points, weekly_points, weekly_points_reset_at, win_streak, games_played
    FROM users
    WHERE id = ${params.userId}
    LIMIT 1
  `) as {
    platform_points: number;
    weekly_points: number;
    weekly_points_reset_at: string | Date;
    win_streak: number;
    games_played: number;
  }[];

  const user = userRows[0];
  if (!user) return;

  const resetAgeMs =
    Date.now() - new Date(user.weekly_points_reset_at).getTime();
  const shouldResetWeekly = resetAgeMs > 7 * 24 * 60 * 60 * 1000;
  const currentWeekly = shouldResetWeekly ? 0 : Number(user.weekly_points || 0);

  const nextStreak =
    params.outcome === "win" || params.outcome === "completed"
      ? Number(user.win_streak || 0) + 1
      : 0;

  let bonusPoints = 0;

  if (params.outcome === "win") {
    bonusPoints += await unlockAchievement(params.userId, "first_victory");
  }
  if (params.gameSlug === "sudoku" && params.outcome === "completed") {
    bonusPoints += await unlockAchievement(params.userId, "puzzle_solver");
  }
  if (Number(user.games_played || 0) >= 5) {
    bonusPoints += await unlockAchievement(params.userId, "five_matches");
  }
  if (nextStreak >= 3) {
    bonusPoints += await unlockAchievement(params.userId, "unstoppable_3");
  }
  if (params.mode === "private-room" || params.mode === "matchmaking") {
    bonusPoints += await unlockAchievement(params.userId, "social_player");
  }

  const totalAward = basePoints + bonusPoints;
  const nextPlatformPoints = Number(user.platform_points || 0) + totalAward;
  const nextWeeklyPoints = currentWeekly + totalAward;

  await sql`
    UPDATE users
    SET
      platform_points = ${nextPlatformPoints},
      weekly_points = ${nextWeeklyPoints},
      weekly_points_reset_at = ${
        shouldResetWeekly
          ? new Date().toISOString()
          : new Date(user.weekly_points_reset_at).toISOString()
      },
      win_streak = ${nextStreak},
      updated_at = NOW()
    WHERE id = ${params.userId}
  `;

  // Sync unlocked cosmetics based on points, level, and achievements
  const { level } = calculateLevel(nextPlatformPoints);
  if (level >= 2 || nextPlatformPoints >= 100) {
    await unlockCosmetic(params.userId, "coral_glow");
    await unlockCosmetic(params.userId, "warm_sunset");
  }
  if (nextPlatformPoints >= 150) {
    await unlockCosmetic(params.userId, "mint_breeze");
  }
  if (level >= 3) {
    await unlockCosmetic(params.userId, "gold_crown");
  }

  const achRows = (await sql`
    SELECT achievement_key FROM user_achievements WHERE user_id = ${params.userId}
  `) as { achievement_key: string }[];
  const achSet = new Set(achRows.map((a) => String(a.achievement_key)));

  if (achSet.has("puzzle_solver")) {
    await unlockCosmetic(params.userId, "mint_ring");
    await unlockCosmetic(params.userId, "Puzzle Solver");
  }
  if (achSet.has("first_victory")) {
    await unlockCosmetic(params.userId, "Connect Ace");
  }
  if (achSet.has("social_player")) {
    await unlockCosmetic(params.userId, "Community Star");
  }
  if (achSet.has("unstoppable_3")) {
    await unlockCosmetic(params.userId, "gold_crown");
  }
}

/**
 * Updates independent per-game ELO ratings for 2-player multiplayer matches.
 * Strictly separate from Platform Points and Cosmetic Rewards.
 */
export async function updateGameElo(params: {
  gameSlug: string;
  playerAId: string;
  playerBId: string;
  winnerUserId: string | null;
  isDraw: boolean;
}): Promise<void> {
  const sql = getSql();

  for (const uid of [params.playerAId, params.playerBId]) {
    await sql`
      INSERT INTO game_ratings (user_id, game_slug, rating)
      VALUES (${uid}, ${params.gameSlug}, ${BASE_RATING})
      ON CONFLICT (user_id, game_slug) DO NOTHING
    `;
  }

  const rows = (await sql`
    SELECT user_id, rating
    FROM game_ratings
    WHERE game_slug = ${params.gameSlug}
      AND user_id IN (${params.playerAId}, ${params.playerBId})
  `) as { user_id: string; rating: number }[];

  const ratingA =
    rows.find((r) => r.user_id === params.playerAId)?.rating ?? BASE_RATING;
  const ratingB =
    rows.find((r) => r.user_id === params.playerBId)?.rating ?? BASE_RATING;

  const expectedA = 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
  const expectedB = 1 - expectedA;

  const scoreA = params.isDraw
    ? 0.5
    : params.winnerUserId === params.playerAId
      ? 1
      : 0;
  const scoreB = 1 - scoreA;

  const nextA = Math.max(100, Math.round(ratingA + ELO_K * (scoreA - expectedA)));
  const nextB = Math.max(100, Math.round(ratingB + ELO_K * (scoreB - expectedB)));

  const updates: [string, number, number][] = [
    [params.playerAId, nextA, scoreA],
    [params.playerBId, nextB, scoreB],
  ];

  for (const [uid, nextRating, score] of updates) {
    const winInc = score === 1 ? 1 : 0;
    const lossInc = score === 0 ? 1 : 0;
    const drawInc = score === 0.5 ? 1 : 0;

    await sql`
      UPDATE game_ratings
      SET
        rating = ${nextRating},
        matches_played = matches_played + 1,
        wins = wins + ${winInc},
        losses = losses + ${lossInc},
        draws = draws + ${drawInc},
        updated_at = NOW()
      WHERE user_id = ${uid} AND game_slug = ${params.gameSlug}
    `;
  }
}

export async function getUserProgression(
  userId: string,
): Promise<ProgressionSummary> {
  const sql = getSql();

  const userRows = (await sql`
    SELECT
      platform_points,
      weekly_points,
      win_streak,
      equipped_frame,
      equipped_title,
      equipped_bg
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `) as {
    platform_points: number;
    weekly_points: number;
    win_streak: number;
    equipped_frame: string;
    equipped_title: string;
    equipped_bg: string;
  }[];

  const u = userRows[0];
  const points = Number(u?.platform_points ?? 0);
  const { level, progressPercent, nextLevelPoints } = calculateLevel(points);

  const achRows = (await sql`
    SELECT achievement_key, unlocked_at
    FROM user_achievements
    WHERE user_id = ${userId}
    ORDER BY unlocked_at DESC
  `) as { achievement_key: string; unlocked_at: string | Date }[];

  const cosRows = (await sql`
    SELECT cosmetic_key
    FROM user_cosmetics
    WHERE user_id = ${userId}
  `) as { cosmetic_key: string }[];

  const starterCosmetics = COSMETICS.filter((c) => c.starter).map((c) => c.key);
  const unlockedCosmetics = Array.from(
    new Set([
      ...starterCosmetics,
      ...cosRows.map((c) => String(c.cosmetic_key)),
    ]),
  );

  const ratingRows = (await sql`
    SELECT game_slug, rating, matches_played, wins, losses, draws
    FROM game_ratings
    WHERE user_id = ${userId}
    ORDER BY rating DESC
  `) as {
    game_slug: string;
    rating: number;
    matches_played: number;
    wins: number;
    losses: number;
    draws: number;
  }[];

  const gameRatings: GameRatingEntry[] = ratingRows.map((r) => ({
    gameSlug: String(r.game_slug),
    rating: Number(r.rating),
    matchesPlayed: Number(r.matches_played),
    wins: Number(r.wins),
    losses: Number(r.losses),
    draws: Number(r.draws),
  }));

  return {
    platformPoints: points,
    weeklyPoints: Number(u?.weekly_points ?? 0),
    level,
    progressPercent,
    nextLevelPoints,
    winStreak: Number(u?.win_streak ?? 0),
    equippedFrame: String(u?.equipped_frame || "none"),
    equippedTitle: String(u?.equipped_title || "Newcomer"),
    equippedBg: String(u?.equipped_bg || "default"),
    unlockedAchievements: achRows.map((a) => ({
      key: String(a.achievement_key),
      unlockedAt: new Date(a.unlocked_at).toISOString(),
    })),
    unlockedCosmetics,
    gameRatings,
  };
}
