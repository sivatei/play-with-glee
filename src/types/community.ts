export interface BracketMatch {
  round: number;
  matchIndex: number;
  player1Id: string | null;
  player1Name: string | null;
  player2Id: string | null;
  player2Name: string | null;
  winnerId: string | null;
  winnerName: string | null;
  roomCode: string | null;
}

export interface TournamentSummary {
  id: string;
  title: string;
  gameSlug: string;
  status: "open" | "in_progress" | "completed";
  maxPlayers: number;
  participantCount: number;
  isJoined: boolean;
  isCreator: boolean;
  winnerUserId: string | null;
  winnerName: string | null;
  matches: BracketMatch[];
  createdAt: string;
}

export interface CommunityEventItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  gameSlug: string;
  bonusPoints: number;
  seasonTag: string;
  endsAt: string;
  claimed: boolean;
  eligible: boolean;
}

export interface LiveRoomPreview {
  code: string;
  gameSlug: string;
  roomType: string;
  player1Name: string;
  player2Name: string;
  movesCount: number;
}

export interface SeasonalTier {
  name: string;
  emoji: string;
  minRating: number;
  tone: "neutral" | "secondary" | "amber" | "indigo";
}

export const SEASONAL_TIERS: SeasonalTier[] = [
  { name: "Bronze", emoji: "🥉", minRating: 0, tone: "neutral" },
  { name: "Silver", emoji: "🥈", minRating: 950, tone: "secondary" },
  { name: "Gold", emoji: "🥇", minRating: 1050, tone: "amber" },
  { name: "Glee Master", emoji: "💎", minRating: 1150, tone: "indigo" },
];

export function getSeasonalTier(rating: number): SeasonalTier {
  for (let i = SEASONAL_TIERS.length - 1; i >= 0; i--) {
    if (rating >= SEASONAL_TIERS[i].minRating) {
      return SEASONAL_TIERS[i];
    }
  }
  return SEASONAL_TIERS[0];
}
