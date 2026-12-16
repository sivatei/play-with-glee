import type { GameCategoryId, GameDefinition, GameMode } from "@/types/games";

export const GAMES_CATALOG: GameDefinition[] = [
  {
    slug: "sudoku",
    title: "Sudoku",
    tagline: "Classic 9x9 logic puzzle for calm solo focus.",
    description:
      "Fill every row, column, and 3x3 box with the digits 1 through 9 without repeating any number.",
    categoryId: "solo-daily",
    categoryName: "Solo & Daily Challenges",
    modes: ["Solo"],
    playersLabel: "1 Player",
    estimatedDuration: "5–15 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Milestone 4",
    statusLabel: "Playable Now",
    featuredStarter: true,
    accent: "secondary",
    emoji: "🔢",
    instructions: {
      objective:
        "Complete the 9x9 grid so each row, each column, and each 3x3 sub-grid contains the numbers 1 to 9 exactly once.",
      rules: [
        "Pre-filled starting numbers cannot be changed.",
        "No number may appear twice in the same row, column, or 3x3 box.",
        "Use logical deduction rather than guessing—every valid puzzle has a single solution.",
      ],
      controls: [
        "Click or tap any empty cell to select it.",
        "Use number keys 1–9 or the on-screen number pad to place a digit.",
        "Toggle Pencil Notes mode to jot down candidate numbers in a cell.",
      ],
      tips: [
        "Scan rows and boxes that already have 6 or more numbers filled in first.",
        "Use Pencil Notes whenever two cells in a box share the same pair of candidates.",
      ],
    },
  },
  {
    slug: "connect-four",
    title: "Connect Four",
    tagline: "Fast, tactical disc-dropping duel for two players.",
    description:
      "Take turns dropping colored discs into a 7-column, 6-row vertical grid and race to connect four in any direction.",
    categoryId: "strategy",
    categoryName: "Strategy & Mind Games",
    modes: ["1v1", "Private Room", "Public Matchmaking"],
    playersLabel: "2 Players",
    estimatedDuration: "3–8 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Milestone 4 / 5",
    statusLabel: "Playable Now",
    featuredStarter: true,
    accent: "primary",
    emoji: "🔴",
    instructions: {
      objective:
        "Be the first player to form an unbroken line of four of your discs horizontally, vertically, or diagonally.",
      rules: [
        "Players alternate turns dropping one disc into any non-full column.",
        "Discs fall straight down to the lowest open slot in the chosen column.",
        "If all 42 slots fill with no line of four, the match ends in a draw.",
      ],
      controls: [
        "Click or tap any column header (or slot in that column) to drop your disc.",
        "On desktop, you can also navigate columns with arrow keys and press Enter.",
      ],
      tips: [
        "Controlling the center column gives you the most horizontal and diagonal winning paths.",
        "Watch for double-threats where one move creates two simultaneous ways to win next turn.",
      ],
    },
  },
  {
    slug: "color-splash",
    title: "Color Splash",
    tagline: "Original matching card game with lively action cards.",
    description:
      "Play cards matching the top discard color or number, trigger Skip, Reverse, and Draw boosts, and empty your hand first.",
    categoryId: "cards-board",
    categoryName: "Card & Board Games",
    modes: ["Multiplayer", "Private Room", "Public Matchmaking"],
    playersLabel: "2–4 Players",
    estimatedDuration: "6–12 min",
    difficulty: "Casual",
    targetMilestone: "After Milestone 5",
    statusLabel: "Planned After Multiplayer",
    featuredStarter: true,
    accent: "indigo",
    emoji: "🃏",
    instructions: {
      objective:
        "Empty your hand before any other player by matching cards to the active color or symbol.",
      rules: [
        "Each player starts with 7 hidden cards managed securely on the server.",
        "On your turn, play a card matching the discard pile's color, number, or action—or draw 1 card.",
        "Action cards (Skip, Reverse, +2, Wild Color) shift momentum and keep rounds lively.",
      ],
      controls: [
        "Click or tap a highlighted playable card in your hand to play it.",
        "Tap the Draw Deck if you have no playable card or want to hold.",
      ],
      tips: [
        "Save Wild cards for moments when you are out of the active color.",
        "Keep track of how many cards each opponent has left before playing +2.",
      ],
    },
  },
  {
    slug: "checkers",
    title: "Checkers",
    tagline: "Classic diagonal capture board game.",
    description:
      "Advance your pieces diagonally, jump opponents to capture them, and crown Kings on the far edge.",
    categoryId: "strategy",
    categoryName: "Strategy & Mind Games",
    modes: ["1v1", "Private Room", "Public Matchmaking"],
    playersLabel: "2 Players",
    estimatedDuration: "8–15 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "indigo",
    emoji: "⚫",
    instructions: {
      objective:
        "Capture all of your opponent's pieces or leave them with no legal moves.",
      rules: [
        "Standard pieces move diagonally forward one square onto dark tiles.",
        "Capture an opponent's piece by jumping diagonally over it to an empty square.",
        "Reaching the opposite back row promotes a piece to a King, able to move forward and backward.",
      ],
      controls: [
        "Select a piece to highlight legal moves, then click the destination square.",
      ],
      tips: [
        "Protect your back row early so your opponent cannot crown an easy King.",
      ],
    },
  },
  {
    slug: "chess",
    title: "Chess",
    tagline: "Timeless 64-square strategy with independent ELO rating.",
    description:
      "Play classic 1v1 Chess with friends or matched opponents, complete with legal move highlights and turn timers.",
    categoryId: "strategy",
    categoryName: "Strategy & Mind Games",
    modes: ["1v1", "Private Room", "Public Matchmaking"],
    playersLabel: "2 Players",
    estimatedDuration: "10–25 min",
    difficulty: "Tactical",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "indigo",
    emoji: "♟️",
    instructions: {
      objective: "Checkmate your opponent's King while protecting your own.",
      rules: [
        "Standard FIDE movement rules including castling, en passant, and pawn promotion.",
        "Matches end in checkmate, resignation, timeout, stalemate, or insufficient material.",
      ],
      controls: [
        "Click a piece to see legal destination squares, then click to move.",
      ],
      tips: [
        "Develop knights and bishops toward the center and castle early for king safety.",
      ],
    },
  },
  {
    slug: "memory-match",
    title: "Memory Card Matching",
    tagline: "Flip, remember, and pair cute illustrated cards.",
    description:
      "Test your visual recall solo against the clock or race a friend to collect the most matching pairs.",
    categoryId: "cards-board",
    categoryName: "Card & Board Games",
    modes: ["Solo", "1v1", "Private Room"],
    playersLabel: "1–2 Players",
    estimatedDuration: "3–6 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "primary",
    emoji: "🧠",
    instructions: {
      objective: "Uncover matching pairs of face-down cards in as few turns as possible.",
      rules: [
        "Flip two cards per turn. If they match, they stay face-up and you score a point.",
        "If they do not match, both cards flip back over after a short peek.",
      ],
      controls: ["Click or tap any face-down card to flip it."],
      tips: ["Scan rows systematically instead of flipping random corners."],
    },
  },
  {
    slug: "ludo",
    title: "Ludo",
    tagline: "Friendly four-corner dice race around the board.",
    description:
      "Roll the dice, bring your tokens onto the track, and race all four safely into the center home.",
    categoryId: "cards-board",
    categoryName: "Card & Board Games",
    modes: ["Multiplayer", "Private Room", "Public Matchmaking"],
    playersLabel: "2–4 Players",
    estimatedDuration: "12–20 min",
    difficulty: "Casual",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "primary",
    emoji: "🎲",
    instructions: {
      objective: "Move all four of your tokens from your base into the center home.",
      rules: [
        "Roll a 6 to bring a token out of your starting base.",
        "Landing on an opponent's non-safe tile sends their token back to base.",
      ],
      controls: ["Click Roll Dice, then click a highlighted token to move it."],
      tips: ["Spread two tokens out so one capture doesn't stall your whole turn."],
    },
  },
  {
    slug: "trivia-battles",
    title: "Trivia Battles",
    tagline: "Fast-paced multiple-choice rounds for groups.",
    description:
      "Answer themed questions faster than the room to climb the round scoreboard.",
    categoryId: "arcade-party",
    categoryName: "Arcade & Party Games",
    modes: ["Multiplayer", "Private Room", "Public Matchmaking"],
    playersLabel: "2–8 Players",
    estimatedDuration: "5–10 min",
    difficulty: "Casual",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "amber",
    emoji: "⚡",
    instructions: {
      objective: "Score the highest points across 10 timed trivia questions.",
      rules: [
        "Every player answers the same question simultaneously before the timer expires.",
        "Faster correct answers earn bonus speed points.",
      ],
      controls: ["Click or tap one of the four answer choices."],
      tips: ["Read the whole question carefully—a quick wrong guess scores zero."],
    },
  },
  {
    slug: "reaction-speed",
    title: "Reaction Speed",
    tagline: "Wait for the green signal and tap first.",
    description:
      "Pure reflex showdown: hold steady until the target flashes, then click faster than your rivals.",
    categoryId: "arcade-party",
    categoryName: "Arcade & Party Games",
    modes: ["Solo"],
    playersLabel: "1 Player",
    estimatedDuration: "2–4 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Milestone 9",
    statusLabel: "Playable Now",
    accent: "amber",
    emoji: "🎯",
    instructions: {
      objective: "Achieve the lowest reaction time in milliseconds without false-starting.",
      rules: [
        "Clicking before the green signal counts as a false start for that round.",
        "Best average across 5 rounds wins the match.",
      ],
      controls: ["Click, tap, or press Spacebar as soon as the signal turns green."],
      tips: ["Focus on the center color shift rather than predicting the timer."],
    },
  },
  {
    slug: "daily-word-guess",
    title: "Daily Word Guess",
    tagline: "Guess the hidden 5-letter word in six tries.",
    description:
      "Use color-coded letter clues each guess to crack today's shared community word puzzle.",
    categoryId: "solo-daily",
    categoryName: "Solo & Daily Challenges",
    modes: ["Solo"],
    playersLabel: "1 Player",
    estimatedDuration: "3–5 min",
    difficulty: "Easy to Learn",
    targetMilestone: "Version 2",
    statusLabel: "Planned · Version 2",
    accent: "secondary",
    emoji: "📝",
    instructions: {
      objective: "Discover the hidden 5-letter word within 6 guesses.",
      rules: [
        "Green means the letter is in the exact right spot.",
        "Amber means the letter is in the word, but in a different spot.",
      ],
      controls: ["Type on your keyboard or tap the on-screen letter keys."],
      tips: ["Start with words containing common vowels and consonants like STARE or AUDIO."],
    },
  },
];

export const ALL_GAME_MODES: GameMode[] = [
  "Solo",
  "1v1",
  "Multiplayer",
  "Private Room",
  "Public Matchmaking",
];

export function getAllGames(): GameDefinition[] {
  return GAMES_CATALOG;
}

export function getGameBySlug(slug: string): GameDefinition | undefined {
  return GAMES_CATALOG.find((game) => game.slug === slug);
}

/** A game is playable once its board is implemented. */
export function isPlayable(game: GameDefinition): boolean {
  return game.statusLabel === "Playable Now";
}

export function getGamesByCategory(categoryId: GameCategoryId): GameDefinition[] {
  return GAMES_CATALOG.filter((game) => game.categoryId === categoryId);
}
