import { GameCategoryPreview, StarterGamePreview } from "@/types/platform";

export const BRAND = {
  name: "Play With Glee",
  tagline: "One place to play, compete, and connect.",
  summary:
    "A welcoming browser gaming community for solo puzzles, friendly private rooms, and fair multiplayer competition.",
};

export const GAME_CATEGORIES: GameCategoryPreview[] = [
  {
    id: "strategy",
    name: "Strategy & Mind Games",
    description:
      "Classic board thinking, spatial puzzles, and head-to-head tactical duels.",
    examples: ["Connect Four", "Sudoku", "Chess", "Checkers", "Word Puzzles"],
    accent: "indigo",
  },
  {
    id: "cards-board",
    name: "Card & Board Games",
    description:
      "Tabletop favorites built for quick friend lobbies and group laughs.",
    examples: ["Color Splash (UNO-inspired)", "Crazy Eights", "Memory Match", "Ludo"],
    accent: "primary",
  },
  {
    id: "arcade-party",
    name: "Arcade & Party Games",
    description:
      "Fast, lighthearted group games made for short energetic sessions.",
    examples: ["Trivia Battles", "Reaction Speed", "Drawing & Guessing", "Survival"],
    accent: "amber",
  },
  {
    id: "solo-daily",
    name: "Solo & Daily Challenges",
    description:
      "Relaxing daily brain teasers you can enjoy at your own pace.",
    examples: ["Daily Sudoku", "Daily Trivia", "Word Guessing", "Number Puzzles"],
    accent: "secondary",
  },
];

export const STARTER_GAMES: StarterGamePreview[] = [
  {
    slug: "sudoku",
    title: "Sudoku",
    category: "Strategy & Mind / Solo",
    description:
      "Clean, distraction-free number grid puzzles with difficulty levels and helpful pencil notes.",
    modes: ["Solo"],
    playersLabel: "1 Player",
    targetMilestone: "Milestone 4",
    statusLabel: "First Solo Game",
    accent: "secondary",
  },
  {
    slug: "connect-four",
    title: "Connect Four",
    category: "Strategy & Mind Games",
    description:
      "Drop colored discs in turns and race to align four in a row horizontally, vertically, or diagonally.",
    modes: ["1v1", "Private Room", "Matchmaking"],
    playersLabel: "2 Players",
    targetMilestone: "Milestone 4 / 5",
    statusLabel: "First 1v1 Game",
    accent: "primary",
  },
  {
    slug: "color-splash",
    title: "Color Splash",
    category: "Card & Board Games",
    description:
      "Original fast-paced matching card game with action cards, custom branding, and hidden hands.",
    modes: ["Multiplayer", "Private Room", "Matchmaking"],
    playersLabel: "2–4 Players",
    targetMilestone: "After Milestone 5",
    statusLabel: "Planned Next",
    accent: "indigo",
  },
];
