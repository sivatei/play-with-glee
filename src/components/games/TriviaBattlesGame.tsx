"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock, Trophy, Vote, XCircle } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { STARTER_AVATARS, type AvatarId } from "@/types/auth";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

type TriviaCategory =
  | "Fruits"
  | "Animals"
  | "Tech"
  | "Solar System"
  | "Math"
  | "Literature"
  | "Poetry"
  | "Countries"
  | "Gaming";

interface TriviaQuestion {
  category: TriviaCategory;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

const ALL_CATEGORIES: { id: TriviaCategory; hint: string }[] = [
  { id: "Fruits", hint: "Tropical, citrus & orchard facts" },
  { id: "Animals", hint: "Wildlife, habitats & speeds" },
  { id: "Tech", hint: "Computing, web & hardware" },
  { id: "Solar System", hint: "Planets, moons & orbits" },
  { id: "Math", hint: "Numbers, geometry & primes" },
  { id: "Literature", hint: "Classic novels & authors" },
  { id: "Poetry", hint: "Verses, meters & poets" },
  { id: "Countries", hint: "Capitals, flags & landmarks" },
  { id: "Gaming", hint: "Board, card & arcade trivia" },
];

const QUESTION_BANK: TriviaQuestion[] = [
  // Fruits (10)
  { category: "Fruits", prompt: "Which fruit is known as the 'king of fruits' in Southeast Asia for its strong aroma?", options: ["Mango", "Durian", "Papaya", "Lychee"], correctIndex: 1 },
  { category: "Fruits", prompt: "Which citrus fruit is a natural hybrid of a pomelo and a mandarin?", options: ["Lime", "Grapefruit", "Orange", "Yuzu"], correctIndex: 2 },
  { category: "Fruits", prompt: "What part of a banana plant does the banana fruit grow on?", options: ["Root", "Herbaceous stem", "Woody bark", "Underground bulb"], correctIndex: 1 },
  { category: "Fruits", prompt: "Which berry has its seeds on the outside rather than the inside?", options: ["Blueberry", "Raspberry", "Strawberry", "Blackberry"], correctIndex: 2 },
  { category: "Fruits", prompt: "A Granny Smith is a famous tart green variety of which fruit?", options: ["Pear", "Apple", "Plum", "Grape"], correctIndex: 1 },
  { category: "Fruits", prompt: "Which fruit is dried to make prunes?", options: ["Apricot", "Fig", "Plum", "Date"], correctIndex: 2 },
  { category: "Fruits", prompt: "Avocados are botanically classified as what?", options: ["Single-seeded berries", "Root vegetables", "Tree nuts", "Legumes"], correctIndex: 0 },
  { category: "Fruits", prompt: "Which tropical fruit has bright pink skin and speckled white or red flesh?", options: ["Rambutan", "Dragon fruit", "Guava", "Starfruit"], correctIndex: 1 },
  { category: "Fruits", prompt: "What vitamin is most famously abundant in oranges and kiwis?", options: ["Vitamin D", "Vitamin B12", "Vitamin C", "Vitamin K"], correctIndex: 2 },
  { category: "Fruits", prompt: "Which fruit's name comes from the Nahuatl word 'ahuacatl'?", options: ["Tomato", "Avocado", "Pineapple", "Papaya"], correctIndex: 1 },

  // Animals (10)
  { category: "Animals", prompt: "What is the fastest land animal in the world?", options: ["Lion", "Cheetah", "Gazelle", "Greyhound"], correctIndex: 1 },
  { category: "Animals", prompt: "How many hearts does an octopus have?", options: ["1", "2", "3", "4"], correctIndex: 2 },
  { category: "Animals", prompt: "Which mammal is capable of true sustained flight?", options: ["Flying squirrel", "Bat", "Sugar glider", "Colugo"], correctIndex: 1 },
  { category: "Animals", prompt: "What is a group of lions called?", options: ["Pack", "Herd", "Pride", "Troop"], correctIndex: 2 },
  { category: "Animals", prompt: "Which bird is famous for being able to fly backward?", options: ["Kingfisher", "Hummingbird", "Swallow", "Falcon"], correctIndex: 1 },
  { category: "Animals", prompt: "Which marine animal is the largest mammal ever known to have lived?", options: ["Orca", "Sperm whale", "Blue whale", "Whale shark"], correctIndex: 2 },
  { category: "Animals", prompt: "What color is a polar bear's skin beneath its white fur?", options: ["Pink", "Black", "Gray", "Pale blue"], correctIndex: 1 },
  { category: "Animals", prompt: "Which animal sleeps standing up and has a 360-degree field of vision?", options: ["Horse", "Koala", "Sloth", "Penguin"], correctIndex: 0 },
  { category: "Animals", prompt: "A 'joey' is the baby of which type of animal?", options: ["Fox", "Kangaroo", "Deer", "Otter"], correctIndex: 1 },
  { category: "Animals", prompt: "Which reptile is famous for changing skin color for communication and temperature?", options: ["Gecko", "Chameleon", "Iguana", "Komodo dragon"], correctIndex: 1 },

  // Tech (10)
  { category: "Tech", prompt: "What does HTTP stand for?", options: ["HyperText Transfer Protocol", "High Transmission Text Process", "Hyperlink Terminal Transport", "Host Transfer Tool Protocol"], correctIndex: 0 },
  { category: "Tech", prompt: "Which data structure operates on Last-In, First-Out (LIFO)?", options: ["Queue", "Stack", "Hash Table", "Linked List"], correctIndex: 1 },
  { category: "Tech", prompt: "How many bits make up one byte?", options: ["4", "8", "16", "32"], correctIndex: 1 },
  { category: "Tech", prompt: "Which language is primarily used to style web pages?", options: ["HTML", "CSS", "SQL", "Python"], correctIndex: 1 },
  { category: "Tech", prompt: "What does CPU stand for?", options: ["Central Processing Unit", "Core Program Utility", "Computer Power Unit", "Central Packet Uploader"], correctIndex: 0 },
  { category: "Tech", prompt: "Which company created the TypeScript programming language?", options: ["Google", "Meta", "Microsoft", "Apple"], correctIndex: 2 },
  { category: "Tech", prompt: "In binary, what decimal number does '1010' represent?", options: ["8", "10", "12", "14"], correctIndex: 1 },
  { category: "Tech", prompt: "What does 'DNS' translate human domain names into?", options: ["MAC addresses", "IP addresses", "HTML tags", "SSL keys"], correctIndex: 1 },
  { category: "Tech", prompt: "Which version control command creates a snapshot of staged changes?", options: ["git push", "git commit", "git clone", "git fetch"], correctIndex: 1 },
  { category: "Tech", prompt: "What does SSD stand for in computer storage?", options: ["Solid State Drive", "System Storage Disk", "Serial Speed Device", "Static Sector Drive"], correctIndex: 0 },

  // Solar System (10)
  { category: "Solar System", prompt: "Which planet in our solar system has the most known moons?", options: ["Jupiter", "Saturn", "Uranus", "Neptune"], correctIndex: 1 },
  { category: "Solar System", prompt: "Which planet is closest in size to Earth?", options: ["Mars", "Venus", "Mercury", "Neptune"], correctIndex: 1 },
  { category: "Solar System", prompt: "Which planet is famous for its Great Red Spot storm?", options: ["Mars", "Jupiter", "Saturn", "Uranus"], correctIndex: 1 },
  { category: "Solar System", prompt: "Which is the smallest planet in our solar system?", options: ["Mars", "Mercury", "Venus", "Pluto"], correctIndex: 1 },
  { category: "Solar System", prompt: "What is the hottest planet in our solar system due to its thick atmosphere?", options: ["Mercury", "Venus", "Mars", "Jupiter"], correctIndex: 1 },
  { category: "Solar System", prompt: "Between which two planets does the main asteroid belt lie?", options: ["Earth & Mars", "Mars & Jupiter", "Jupiter & Saturn", "Venus & Earth"], correctIndex: 1 },
  { category: "Solar System", prompt: "Which planet rotates on its side at nearly a 98-degree tilt?", options: ["Neptune", "Saturn", "Uranus", "Mercury"], correctIndex: 2 },
  { category: "Solar System", prompt: "What is the name of Earth's largest natural satellite?", options: ["Titan", "Europa", "The Moon", "Phobos"], correctIndex: 2 },
  { category: "Solar System", prompt: "Approximately how long does light from the Sun take to reach Earth?", options: ["8 seconds", "8 minutes", "8 hours", "8 days"], correctIndex: 1 },
  { category: "Solar System", prompt: "Which dwarf planet orbits in the Kuiper Belt beyond Neptune?", options: ["Ceres", "Pluto", "Io", "Ganymede"], correctIndex: 1 },

  // Math (10)
  { category: "Math", prompt: "What is the only even prime number?", options: ["0", "2", "4", "6"], correctIndex: 1 },
  { category: "Math", prompt: "What is the sum of the interior angles of any triangle?", options: ["90°", "180°", "270°", "360°"], correctIndex: 1 },
  { category: "Math", prompt: "What is the square root of 144?", options: ["11", "12", "13", "14"], correctIndex: 1 },
  { category: "Math", prompt: "In Roman numerals, what number does 'L' represent?", options: ["10", "50", "100", "500"], correctIndex: 1 },
  { category: "Math", prompt: "What is 15% of 200?", options: ["20", "25", "30", "35"], correctIndex: 2 },
  { category: "Math", prompt: "How many sides does a dodecagon have?", options: ["10", "12", "14", "20"], correctIndex: 1 },
  { category: "Math", prompt: "What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, ...?", options: ["11", "12", "13", "14"], correctIndex: 2 },
  { category: "Math", prompt: "What is 7 × 8?", options: ["54", "56", "58", "64"], correctIndex: 1 },
  { category: "Math", prompt: "Which constant represents the ratio of a circle's circumference to its diameter?", options: ["Euler's e", "Pi (π)", "Phi (φ)", "Tau (τ)"], correctIndex: 1 },
  { category: "Math", prompt: "What is 2 raised to the power of 5?", options: ["16", "25", "32", "64"], correctIndex: 2 },

  // Literature (10)
  { category: "Literature", prompt: "Who wrote the classic novel 'Pride and Prejudice'?", options: ["Charlotte Brontë", "Jane Austen", "Mary Shelley", "Emily Brontë"], correctIndex: 1 },
  { category: "Literature", prompt: "In 'Moby-Dick', what is the name of the obsessed ship captain?", options: ["Captain Hook", "Captain Nemo", "Captain Ahab", "Captain Flint"], correctIndex: 2 },
  { category: "Literature", prompt: "Who wrote '1984' and 'Animal Farm'?", options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "H.G. Wells"], correctIndex: 1 },
  { category: "Literature", prompt: "Which detective lives at 221B Baker Street?", options: ["Hercule Poirot", "Sherlock Holmes", "Philip Marlowe", "Auguste Dupin"], correctIndex: 1 },
  { category: "Literature", prompt: "Who authored 'The Odyssey' and 'The Iliad'?", options: ["Virgil", "Sophocles", "Homer", "Plato"], correctIndex: 2 },
  { category: "Literature", prompt: "In 'The Great Gatsby', what color is the light at the end of Daisy's dock?", options: ["Blue", "Gold", "Green", "Red"], correctIndex: 2 },
  { category: "Literature", prompt: "Who wrote 'Frankenstein' at just 18 years old?", options: ["Mary Shelley", "Bram Stoker", "Edgar Allan Poe", "Louisa May Alcott"], correctIndex: 0 },
  { category: "Literature", prompt: "What is the fictional setting of Harper Lee's 'To Kill a Mockingbird'?", options: ["Maycomb", "Castle Rock", "Gilead", "Middlemarch"], correctIndex: 0 },
  { category: "Literature", prompt: "Who wrote 'One Hundred Years of Solitude'?", options: ["Pablo Neruda", "Gabriel García Márquez", "Jorge Luis Borges", "Isabel Allende"], correctIndex: 1 },
  { category: "Literature", prompt: "In 'The Hobbit', what is the name of the dragon guarding the Lonely Mountain?", options: ["Glaurung", "Smaug", "Balerion", "Ancalagon"], correctIndex: 1 },

  // Poetry (10)
  { category: "Poetry", prompt: "How many lines does a traditional Shakespearean sonnet have?", options: ["10", "12", "14", "16"], correctIndex: 2 },
  { category: "Poetry", prompt: "What is the syllable pattern of a traditional Japanese haiku?", options: ["5-5-5", "5-7-5", "7-5-7", "4-6-4"], correctIndex: 1 },
  { category: "Poetry", prompt: "Who wrote the famous poem 'The Raven'?", options: ["Walt Whitman", "Robert Frost", "Edgar Allan Poe", "Emily Dickinson"], correctIndex: 2 },
  { category: "Poetry", prompt: "Which poet wrote 'Two roads diverged in a yellow wood'?", options: ["Robert Frost", "William Wordsworth", "T.S. Eliot", "Langston Hughes"], correctIndex: 0 },
  { category: "Poetry", prompt: "What poetic device repeats the same starting consonant sound in nearby words?", options: ["Metaphor", "Alliteration", "Onomatopoeia", "Hyperbole"], correctIndex: 1 },
  { category: "Poetry", prompt: "Who wrote 'Still I Rise' and 'Caged Bird'?", options: ["Sylvia Plath", "Maya Angelou", "Gwendolyn Brooks", "Adrienne Rich"], correctIndex: 1 },
  { category: "Poetry", prompt: "A humorous five-line poem with an AABBA rhyme scheme is called a what?", options: ["Elegy", "Limerick", "Ballad", "Ode"], correctIndex: 1 },
  { category: "Poetry", prompt: "Which Romantic poet wrote 'I Wandered Lonely as a Cloud'?", options: ["John Keats", "William Wordsworth", "Lord Byron", "Percy Shelley"], correctIndex: 1 },
  { category: "Poetry", prompt: "What is poetry that does not follow a regular meter or rhyme scheme called?", options: ["Blank verse", "Free verse", "Heroic couplet", "Villanelle"], correctIndex: 1 },
  { category: "Poetry", prompt: "Who wrote 'Hope is the thing with feathers'?", options: ["Emily Dickinson", "Christina Rossetti", "Elizabeth Barrett Browning", "Sappho"], correctIndex: 0 },

  // Countries (10)
  { category: "Countries", prompt: "What is the capital city of Japan?", options: ["Kyoto", "Osaka", "Tokyo", "Sapporo"], correctIndex: 2 },
  { category: "Countries", prompt: "Which country has the maple leaf on its national flag?", options: ["Switzerland", "Canada", "Austria", "Denmark"], correctIndex: 1 },
  { category: "Countries", prompt: "Which country is home to the ancient city of Petra?", options: ["Egypt", "Jordan", "Morocco", "Oman"], correctIndex: 1 },
  { category: "Countries", prompt: "What is the capital city of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Brisbane"], correctIndex: 2 },
  { category: "Countries", prompt: "Which South American country speaks Portuguese as its official language?", options: ["Argentina", "Colombia", "Brazil", "Peru"], correctIndex: 2 },
  { category: "Countries", prompt: "Which European country is shaped like a boot?", options: ["Spain", "Greece", "Italy", "Portugal"], correctIndex: 2 },
  { category: "Countries", prompt: "What is the smallest independent country in the world by area?", options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"], correctIndex: 2 },
  { category: "Countries", prompt: "Which country is known as the 'Land of Fire and Ice'?", options: ["Norway", "Iceland", "Finland", "New Zealand"], correctIndex: 1 },
  { category: "Countries", prompt: "What is the capital city of South Korea?", options: ["Busan", "Incheon", "Seoul", "Daegu"], correctIndex: 2 },
  { category: "Countries", prompt: "Which country has the longest coastline in the world?", options: ["Russia", "Indonesia", "Canada", "Australia"], correctIndex: 2 },

  // Gaming (10)
  { category: "Gaming", prompt: "In standard Chess, which piece can only move diagonally?", options: ["Rook", "Bishop", "Knight", "Pawn"], correctIndex: 1 },
  { category: "Gaming", prompt: "How many columns does a standard Connect Four board have?", options: ["6", "7", "8", "9"], correctIndex: 1 },
  { category: "Gaming", prompt: "In a standard 9x9 Sudoku, what is the sum of numbers in each row?", options: ["36", "40", "45", "54"], correctIndex: 2 },
  { category: "Gaming", prompt: "In Ludo, which dice roll lets you move a token out of base?", options: ["1", "4", "5", "6"], correctIndex: 3 },
  { category: "Gaming", prompt: "How many squares are on a standard Chessboard?", options: ["36", "49", "64", "81"], correctIndex: 2 },
  { category: "Gaming", prompt: "In Checkers, what happens when a regular piece reaches the far back row?", options: ["It is removed", "It becomes a King", "You draw a card", "The game ends"], correctIndex: 1 },
  { category: "Gaming", prompt: "In Chess, what is the only piece that can jump over other pieces?", options: ["Queen", "Bishop", "Knight", "Rook"], correctIndex: 2 },
  { category: "Gaming", prompt: "How many cards are in a standard deck of playing cards (without Jokers)?", options: ["48", "50", "52", "54"], correctIndex: 2 },
  { category: "Gaming", prompt: "In Color Splash, what does a Reverse card do in a 4-player game?", options: ["Skips everyone", "Flips turn direction", "Draws 4 cards", "Ends the match"], correctIndex: 1 },
  { category: "Gaming", prompt: "In Chess, putting an opponent's King in check with no legal escape is called?", options: ["Stalemate", "Castling", "Checkmate", "En passant"], correctIndex: 2 },
];

const TOTAL_QUESTIONS = 10;
const QUESTION_SECONDS = 15;

interface PlayerScore {
  id: string;
  name: string;
  score: number;
  isHuman: boolean;
  accuracy: number;
  avatarId: AvatarId;
}

function pickRandomAvatars(count: number): AvatarId[] {
  const pool = STARTER_AVATARS.map((a) => a.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function createInitialPlayers(humanAvatar: AvatarId = "cat"): PlayerScore[] {
  const botAvatars = pickRandomAvatars(3);
  return [
    { id: "you", name: "You", score: 0, isHuman: true, accuracy: 1, avatarId: humanAvatar },
    { id: "bot-1", name: "NovaBot", score: 0, isHuman: false, accuracy: 0.72, avatarId: botAvatars[0] },
    { id: "bot-2", name: "PixelAce", score: 0, isHuman: false, accuracy: 0.6, avatarId: botAvatars[1] },
    { id: "bot-3", name: "QuizWiz", score: 0, isHuman: false, accuracy: 0.8, avatarId: botAvatars[2] },
  ];
}

function pickQuestionsForCategory(category: TriviaCategory): TriviaQuestion[] {
  const pool = QUESTION_BANK.filter((q) => q.category === category);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, TOTAL_QUESTIONS);
}

function generateVotesAndWinner(
  playerChoice: TriviaCategory,
  botIds: string[],
): { votes: Record<string, TriviaCategory>; winner: TriviaCategory } {
  const votes: Record<string, TriviaCategory> = { you: playerChoice };
  const otherCats = ALL_CATEGORIES.map((c) => c.id).filter(
    (id) => id !== playerChoice,
  );
  const rivalHotCat =
    otherCats[Math.floor(Math.random() * otherCats.length)] ?? playerChoice;

  for (const botId of botIds) {
    const r = Math.random();
    if (r < 0.38) {
      votes[botId] = playerChoice;
    } else if (r < 0.72) {
      votes[botId] = rivalHotCat;
    } else {
      votes[botId] =
        ALL_CATEGORIES[Math.floor(Math.random() * ALL_CATEGORIES.length)].id;
    }
  }

  const counts = new Map<TriviaCategory, number>();
  for (const cat of Object.values(votes)) {
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  let bestCat = playerChoice;
  let bestCount = -1;
  for (const [cat, cnt] of counts.entries()) {
    if (cnt > bestCount || (cnt === bestCount && cat === playerChoice)) {
      bestCount = cnt;
      bestCat = cat;
    }
  }
  return { votes, winner: bestCat };
}

export function TriviaBattlesGame({ game }: { game: GameDefinition }) {
  const { user } = useAuth();
  const [phase, setPhase] = useState<"voting" | "playing" | "finished">("voting");
  const [players, setPlayers] = useState<PlayerScore[]>(() =>
    createInitialPlayers((user?.avatarId as AvatarId | undefined) ?? "cat"),
  );
  const [votesByPlayer, setVotesByPlayer] = useState<Record<string, TriviaCategory>>({});
  const [winningCategory, setWinningCategory] = useState<TriviaCategory>("Fruits");
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() =>
    pickQuestionsForCategory("Fruits"),
  );
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const currentQ = questions[qIndex];
  const hasVoted = Boolean(votesByPlayer["you"]);

  useEffect(() => {
    if (phase !== "playing" || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, phase]);

  const persistResult = useCallback(
    async (
      placement: number,
      finalScore: number,
      duration: number,
      category: TriviaCategory,
    ) => {
      if (savedRef.current) return;
      savedRef.current = true;
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "trivia-battles",
            mode: "solo-bots",
            outcome: placement === 1 ? "win" : "loss",
            durationSeconds: duration,
            movesCount: TOTAL_QUESTIONS,
            metadata: { placement, score: finalScore, correctCount, category },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [correctCount],
  );

  const handleCastVote = (category: TriviaCategory) => {
    if (phase !== "voting" || hasVoted) return;

    const botIds = players.filter((p) => !p.isHuman).map((p) => p.id);
    const { votes, winner } = generateVotesAndWinner(category, botIds);
    setVotesByPlayer(votes);
    setWinningCategory(winner);
    setQuestions(pickQuestionsForCategory(winner));

    // Brief 1.8s pause to show the vote tally before starting Question 1
    window.setTimeout(() => {
      setPhase("playing");
    }, 1800);
  };

  const finalizeRound = useCallback(
    (chosenIdx: number | null, remainingSec: number) => {
      if (revealed) return;
      setRevealed(true);
      const isRight = chosenIdx === currentQ.correctIndex;
      if (isRight) {
        setCorrectCount((prev) => prev + 1);
      }

      const humanGain = isRight ? 100 + remainingSec * 5 : 0;

      setPlayers((prev) =>
        prev.map((p) => {
          if (p.isHuman) {
            return { ...p, score: p.score + humanGain };
          }
          const botCorrect = Math.random() < p.accuracy;
          const botSpeedBonus = Math.floor(Math.random() * 12) * 5;
          return {
            ...p,
            score: p.score + (botCorrect ? 100 + botSpeedBonus : 0),
          };
        }),
      );
    },
    [currentQ.correctIndex, revealed],
  );

  useEffect(() => {
    if (phase !== "playing" || isPaused || revealed) return;
    const id = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        finalizeRound(null, 0);
      } else {
        setTimeLeft((prev) => prev - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [finalizeRound, isPaused, phase, revealed, timeLeft]);

  const handleSelectOption = (idx: number) => {
    if (revealed || isPaused || phase !== "playing") return;
    setSelectedOption(idx);
    finalizeRound(idx, timeLeft);
  };

  const handleNext = () => {
    if (qIndex + 1 >= TOTAL_QUESTIONS) {
      setPhase("finished");
      const sorted = [...players].sort((a, b) => b.score - a.score);
      const placement = sorted.findIndex((p) => p.isHuman) + 1;
      const myScore = players.find((p) => p.isHuman)?.score ?? 0;
      void persistResult(placement, myScore, elapsedSeconds, winningCategory);
      return;
    }
    setQIndex((prev) => prev + 1);
    setTimeLeft(QUESTION_SECONDS);
    setSelectedOption(null);
    setRevealed(false);
  };

  const handleRestart = () => {
    setPhase("voting");
    setVotesByPlayer({});
    setQIndex(0);
    setTimeLeft(QUESTION_SECONDS);
    setSelectedOption(null);
    setRevealed(false);
    setPlayers(
      createInitialPlayers((user?.avatarId as AvatarId | undefined) ?? "cat"),
    );
    setCorrectCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    savedRef.current = false;
    setSaveStatus("saving");
  };

  const ranked = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players],
  );
  const myPlacement = ranked.findIndex((p) => p.isHuman) + 1;
  const myScore = players.find((p) => p.isHuman)?.score ?? 0;

  return (
    <GameShell
      game={game}
      modeLabel={
        phase === "voting" ? "Category Vote" : `${winningCategory} · 4P Battle`
      }
      elapsedSeconds={elapsedSeconds}
      movesCount={qIndex + (revealed ? 1 : 0)}
      isPaused={isPaused}
      onTogglePause={
        phase === "playing" ? () => setIsPaused((p) => !p) : undefined
      }
      onRestart={handleRestart}
    >
      {phase === "voting" ? (
        <Card className="mx-auto max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Vote className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-xl font-extrabold text-ink">
                  Vote for a Trivia Category
                </h2>
              </div>
              <p className="text-xs text-muted">
                Everyone in the room votes. The highest-voted category is picked
                and the lowest votes are left out!
              </p>
            </div>
            {hasVoted ? (
              <Badge tone="secondary">
                Winning: {winningCategory} — Starting...
              </Badge>
            ) : (
              <Badge tone="primary">Pick 1 Category</Badge>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_CATEGORIES.map((cat) => {
              const voters = players.filter(
                (p) => votesByPlayer[p.id] === cat.id,
              );
              const isWinner = hasVoted && winningCategory === cat.id;
              const isEliminated = hasVoted && winningCategory !== cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={hasVoted}
                  onClick={() => handleCastVote(cat.id)}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border-2 p-4 text-left transition ${
                    isWinner
                      ? "border-secondary bg-secondary/15 ring-2 ring-secondary/35"
                      : isEliminated
                        ? "border-line bg-surface-soft/40 opacity-50"
                        : "border-line bg-surface-soft/70 hover:border-primary/55 hover:bg-primary/5"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-extrabold text-ink">
                        {cat.id}
                      </span>
                      {hasVoted ? (
                        <Badge tone={isWinner ? "secondary" : "neutral"}>
                          {voters.length}{" "}
                          {voters.length === 1 ? "vote" : "votes"}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted">{cat.hint}</p>
                  </div>

                  {voters.length > 0 ? (
                    <div className="flex items-center gap-1.5 border-t border-line/70 pt-2">
                      {voters.map((v) => (
                        <PlayerAvatar
                          key={v.id}
                          avatarId={v.avatarId}
                          size="xs"
                        />
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </Card>
      ) : phase === "finished" ? (
        <div className="space-y-4">
          <MatchResultCard
            title={
              myPlacement === 1
                ? "You Win! #1 Place"
                : myPlacement >= players.length
                  ? "You Lose"
                  : `You Placed #${myPlacement}!`
            }
            subtitle={`Category: ${winningCategory} · You answered ${correctCount} of ${TOTAL_QUESTIONS} questions correctly for ${myScore} points.`}
            badgeText={
              myPlacement === 1
                ? "#1 Place"
                : myPlacement >= players.length
                  ? `#${myPlacement} · Last Place`
                  : `#${myPlacement} Place`
            }
            badgeTone={
              myPlacement === 1
                ? "secondary"
                : myPlacement >= players.length
                  ? "amber"
                  : "indigo"
            }
            placement={myPlacement}
            totalPlayers={players.length}
            durationSeconds={elapsedSeconds}
            movesCount={TOTAL_QUESTIONS}
            extraLabel="Total Score"
            extraValue={`${myScore} pts`}
            saveStatus={saveStatus}
            onPlayAgain={handleRestart}
          />
          <Card className="space-y-3">
            <h3 className="font-display text-base font-bold text-ink">
              Final Room Standings
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {ranked.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                    p.isHuman
                      ? "border-primary/40 bg-primary/10"
                      : "border-line bg-surface-soft/70"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-ink">
                    <PlayerAvatar avatarId={p.avatarId} size="xs" />
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-display text-sm font-extrabold text-primary">
                    {p.score} pts
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="primary">
                  Question {qIndex + 1} / {TOTAL_QUESTIONS}
                </Badge>
                <Badge tone="neutral">{currentQ.category}</Badge>
              </div>
              <Badge tone={timeLeft <= 5 ? "amber" : "secondary"}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {timeLeft}s
              </Badge>
            </div>

            <h2 className="font-display text-xl font-extrabold text-ink sm:text-2xl">
              {currentQ.prompt}
            </h2>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.correctIndex;
                const isPicked = idx === selectedOption;

                let style =
                  "border-line bg-surface-soft/70 hover:border-primary/50 text-ink";
                if (revealed) {
                  if (isCorrect) {
                    style =
                      "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                  } else if (isPicked) {
                    style =
                      "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                  } else {
                    style = "border-line bg-surface-soft/40 text-muted opacity-70";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={revealed || isPaused}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition ${style}`}
                  >
                    <span>{opt}</span>
                    {revealed && isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : null}
                    {revealed && isPicked && !isCorrect ? (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {revealed ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-sm font-semibold text-muted">
                  {selectedOption === currentQ.correctIndex
                    ? "Correct! Speed bonus awarded."
                    : selectedOption === null
                      ? "Time's up!"
                      : `Correct answer: ${currentQ.options[currentQ.correctIndex]}`}
                </p>
                <Button type="button" variant="primary" onClick={handleNext}>
                  {qIndex + 1 >= TOTAL_QUESTIONS
                    ? "See Final Standings"
                    : "Next Question"}
                </Button>
              </div>
            ) : null}
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-ink">
                Live Scoreboard
              </h3>
            </div>
            <div className="space-y-2">
              {ranked.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold ${
                    p.isHuman
                      ? "border-primary/40 bg-primary/10 text-ink"
                      : "border-line bg-surface-soft/60 text-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <PlayerAvatar avatarId={p.avatarId} size="xs" />
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-display font-extrabold text-ink">
                    {p.score}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </GameShell>
  );
}
