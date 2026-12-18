"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock, Trophy, XCircle } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { STARTER_AVATARS, type AvatarId } from "@/types/auth";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

interface TriviaQuestion {
  category: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

const QUESTION_BANK: TriviaQuestion[] = [
  {
    category: "Gaming",
    prompt: "In standard Chess, which piece can only move diagonally?",
    options: ["Rook", "Bishop", "Knight", "Pawn"],
    correctIndex: 1,
  },
  {
    category: "Science",
    prompt: "What is the chemical symbol for Gold?",
    options: ["Ag", "Gd", "Au", "Go"],
    correctIndex: 2,
  },
  {
    category: "Geography",
    prompt: "Which ocean is the largest on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctIndex: 3,
  },
  {
    category: "Tech",
    prompt: "What does HTTP stand for?",
    options: [
      "HyperText Transfer Protocol",
      "High Transmission Text Process",
      "Hyperlink Terminal Transport",
      "Host Transfer Tool Protocol",
    ],
    correctIndex: 0,
  },
  {
    category: "Gaming",
    prompt: "How many columns does a standard Connect Four board have?",
    options: ["6", "7", "8", "9"],
    correctIndex: 1,
  },
  {
    category: "Space",
    prompt: "Which planet in our solar system has the most moons?",
    options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
    correctIndex: 1,
  },
  {
    category: "Logic",
    prompt: "In a standard 9x9 Sudoku, what is the sum of numbers in each row?",
    options: ["36", "40", "45", "54"],
    correctIndex: 2,
  },
  {
    category: "Geography",
    prompt: "What is the capital city of Japan?",
    options: ["Kyoto", "Osaka", "Tokyo", "Sapporo"],
    correctIndex: 2,
  },
  {
    category: "Science",
    prompt: "How many bones are in the adult human body?",
    options: ["196", "206", "216", "226"],
    correctIndex: 1,
  },
  {
    category: "Tech",
    prompt: "Which data structure operates on Last-In, First-Out (LIFO)?",
    options: ["Queue", "Stack", "Hash Table", "Linked List"],
    correctIndex: 1,
  },
  {
    category: "Gaming",
    prompt: "In Ludo, which dice roll lets you move a token out of base?",
    options: ["1", "4", "5", "6"],
    correctIndex: 3,
  },
  {
    category: "Culture",
    prompt: "Which instrument has 88 keys on a standard full-size model?",
    options: ["Harpsichord", "Accordion", "Piano", "Organ"],
    correctIndex: 2,
  },
  {
    category: "Nature",
    prompt: "What is the fastest land animal?",
    options: ["Lion", "Cheetah", "Gazelle", "Greyhound"],
    correctIndex: 1,
  },
  {
    category: "Math",
    prompt: "What is the only even prime number?",
    options: ["0", "2", "4", "6"],
    correctIndex: 1,
  },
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

function pickQuestions(): TriviaQuestion[] {
  const copy = [...QUESTION_BANK];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, TOTAL_QUESTIONS);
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

export function TriviaBattlesGame({ game }: { game: GameDefinition }) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() =>
    pickQuestions(),
  );
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [players, setPlayers] = useState<PlayerScore[]>(() =>
    createInitialPlayers((user?.avatarId as AvatarId | undefined) ?? "cat"),
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const currentQ = questions[qIndex];

  useEffect(() => {
    if (finished || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, isPaused]);

  const persistResult = useCallback(
    async (placement: number, finalScore: number, duration: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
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
            metadata: { placement, score: finalScore, correctCount },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [correctCount],
  );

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
    if (finished || isPaused || revealed) return;
    const id = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        finalizeRound(null, 0);
      } else {
        setTimeLeft((prev) => prev - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [finalizeRound, finished, isPaused, revealed, timeLeft]);

  const handleSelectOption = (idx: number) => {
    if (revealed || isPaused || finished) return;
    setSelectedOption(idx);
    finalizeRound(idx, timeLeft);
  };

  const handleNext = () => {
    if (qIndex + 1 >= TOTAL_QUESTIONS) {
      setFinished(true);
      const sorted = [...players].sort((a, b) => b.score - a.score);
      const placement = sorted.findIndex((p) => p.isHuman) + 1;
      const myScore = players.find((p) => p.isHuman)?.score ?? 0;
      void persistResult(placement, myScore, elapsedSeconds);
      return;
    }
    setQIndex((prev) => prev + 1);
    setTimeLeft(QUESTION_SECONDS);
    setSelectedOption(null);
    setRevealed(false);
  };

  const handleRestart = () => {
    setQuestions(pickQuestions());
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
    setFinished(false);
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
      modeLabel="4-Player Battle"
      elapsedSeconds={elapsedSeconds}
      movesCount={qIndex + (revealed ? 1 : 0)}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onRestart={handleRestart}
    >
      {finished ? (
        <div className="space-y-4">
          <MatchResultCard
            title={
              myPlacement === 1
                ? "You Win! #1 Place"
                : myPlacement >= players.length
                  ? "You Lose"
                  : `You Placed #${myPlacement}!`
            }
            subtitle={`You answered ${correctCount} of ${TOTAL_QUESTIONS} questions correctly for ${myScore} points.`}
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
