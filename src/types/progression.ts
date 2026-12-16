export type CosmeticCategory = "frame" | "title" | "bg";

export interface AchievementDef {
  key: string;
  title: string;
  description: string;
  pointsReward: number;
  emoji: string;
}

export interface CosmeticDef {
  key: string;
  category: CosmeticCategory;
  label: string;
  unlockHint: string;
  starter?: boolean;
  previewClass?: string;
}

export interface UnlockedAchievement {
  key: string;
  unlockedAt: string;
}

export interface GameRatingEntry {
  gameSlug: string;
  rating: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface ProgressionSummary {
  platformPoints: number;
  weeklyPoints: number;
  level: number;
  progressPercent: number;
  nextLevelPoints: number;
  winStreak: number;
  equippedFrame: string;
  equippedTitle: string;
  equippedBg: string;
  unlockedAchievements: UnlockedAchievement[];
  unlockedCosmetics: string[];
  gameRatings: GameRatingEntry[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  playerId: string;
  username: string;
  avatarId: string;
  equippedTitle: string;
  equippedFrame: string;
  score: number;
  secondaryLabel: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    key: "first_victory",
    title: "First Victory",
    description: "Win your first match against a bot or player.",
    pointsReward: 50,
    emoji: "🏆",
  },
  {
    key: "puzzle_solver",
    title: "Brain Warmup",
    description: "Complete your first Sudoku puzzle.",
    pointsReward: 40,
    emoji: "🧠",
  },
  {
    key: "five_matches",
    title: "Glee Regular",
    description: "Complete 5 total matches across any games.",
    pointsReward: 75,
    emoji: "🎮",
  },
  {
    key: "unstoppable_3",
    title: "On a Roll",
    description: "Reach a 3-win streak.",
    pointsReward: 100,
    emoji: "🔥",
  },
  {
    key: "social_player",
    title: "Social Player",
    description: "Play a multiplayer match in a Private Room or Matchmaking.",
    pointsReward: 60,
    emoji: "🤝",
  },
];

export const COSMETICS: CosmeticDef[] = [
  // Frames
  {
    key: "none",
    category: "frame",
    label: "Classic Border",
    unlockHint: "Starter",
    starter: true,
    previewClass: "ring-1 ring-line",
  },
  {
    key: "coral_glow",
    category: "frame",
    label: "Coral Glow",
    unlockHint: "Reach Level 2 (100 pts)",
    previewClass: "ring-4 ring-primary/60",
  },
  {
    key: "mint_ring",
    category: "frame",
    label: "Mint Ring",
    unlockHint: "Unlock Brain Warmup",
    previewClass: "ring-4 ring-secondary/70",
  },
  {
    key: "gold_crown",
    category: "frame",
    label: "Golden Frame",
    unlockHint: "Unlock On a Roll or Level 3",
    previewClass: "ring-4 ring-amber",
  },
  {
    key: "season1_crest",
    category: "frame",
    label: "Season 1 Crest",
    unlockHint: "Join a Season 1 Event or Tournament",
    previewClass: "ring-4 ring-indigo",
  },
  // Titles
  {
    key: "Newcomer",
    category: "title",
    label: "Newcomer",
    unlockHint: "Starter",
    starter: true,
  },
  {
    key: "Puzzle Solver",
    category: "title",
    label: "Puzzle Solver",
    unlockHint: "Unlock Brain Warmup",
  },
  {
    key: "Connect Ace",
    category: "title",
    label: "Connect Ace",
    unlockHint: "Unlock First Victory",
  },
  {
    key: "Community Star",
    category: "title",
    label: "Community Star",
    unlockHint: "Unlock Social Player",
  },
  {
    key: "Season 1 Challenger",
    category: "title",
    label: "Season 1 Challenger",
    unlockHint: "Join a Season 1 Event or Tournament",
  },
  // Profile Backgrounds
  {
    key: "default",
    category: "bg",
    label: "Clean Surface",
    unlockHint: "Starter",
    starter: true,
    previewClass: "bg-surface",
  },
  {
    key: "warm_sunset",
    category: "bg",
    label: "Warm Sunset",
    unlockHint: "Reach Level 2 (100 pts)",
    previewClass:
      "bg-gradient-to-br from-amber-200/75 via-rose-100/65 to-orange-200/75 dark:from-amber-500/25 dark:via-rose-500/20 dark:to-orange-600/25 border-orange-300/60 dark:border-orange-500/35",
  },
  {
    key: "mint_breeze",
    category: "bg",
    label: "Mint Breeze",
    unlockHint: "Earn 150 Platform Points",
    previewClass:
      "bg-gradient-to-br from-emerald-100/85 via-teal-50/75 to-cyan-100/85 dark:from-emerald-500/25 dark:via-teal-500/20 dark:to-cyan-600/25 border-emerald-300/60 dark:border-emerald-500/35",
  },
];

export function getCosmeticByKey(key: string): CosmeticDef | undefined {
  return COSMETICS.find((c) => c.key === key);
}

export function calculateLevel(points: number) {
  const safePoints = Math.max(0, points);
  const level = Math.floor(safePoints / 100) + 1;
  const progressPercent = safePoints % 100;
  const nextLevelPoints = level * 100;
  return { level, progressPercent, nextLevelPoints };
}
