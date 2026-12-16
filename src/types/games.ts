export type GameCategoryId =
  | "strategy"
  | "cards-board"
  | "arcade-party"
  | "solo-daily";

export type GameMode =
  | "Solo"
  | "1v1"
  | "Multiplayer"
  | "Private Room"
  | "Public Matchmaking";

export type GameAccent = "primary" | "secondary" | "amber" | "indigo";

export interface GameInstructions {
  objective: string;
  rules: string[];
  controls: string[];
  tips: string[];
}

export interface GameDefinition {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  categoryId: GameCategoryId;
  categoryName: string;
  modes: GameMode[];
  playersLabel: string;
  estimatedDuration: string;
  difficulty: "Easy to Learn" | "Casual" | "Tactical";
  targetMilestone: string;
  statusLabel: string;
  featuredStarter?: boolean;
  accent: GameAccent;
  emoji: string;
  instructions: GameInstructions;
}
