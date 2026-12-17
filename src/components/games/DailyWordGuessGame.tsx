"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Delete, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const MAX_HINTS = 3;

const WORD_BANK = [
  "APPLE", "BRAVE", "CHAIR", "DANCE", "EAGLE", "FLAME", "GRAPE", "HEART",
  "INDEX", "JOKER", "KNIFE", "LEMON", "MAGIC", "NIGHT", "OCEAN", "PIANO",
  "QUEEN", "RIVER", "SMILE", "TIGER", "UNITY", "VIVID", "WATCH", "YOUTH",
  "ZEBRA", "AMBER", "BLOOM", "CLOUD", "DREAM", "EMBER", "FROST", "GLIDE",
  "HONEY", "IVORY", "JOLLY", "KARMA", "LIGHT", "MANGO", "NOBLE", "OLIVE",
  "PEARL", "QUEST", "ROBIN", "SHINE", "TRAIN", "ULTRA", "VALUE", "WHALE",
  "STARE", "AUDIO", "CRANE", "SLATE", "TRACE", "CROWN", "SPARK", "STONE",
  "SWIFT", "FLASH", "PRISM", "CHESS", "SCORE", "BONUS", "LEVEL", "MATCH",
  "ARENA", "BADGE", "BLEND", "PIXEL", "BOARD", "CARDS", "TIMER", "SOLVE",
];

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"],
];

type LetterState = "correct" | "present" | "absent" | "empty";

function getDailyWord(): string {
  const now = new Date();
  const dayIndex = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) /
      86400000,
  );
  return WORD_BANK[dayIndex % WORD_BANK.length];
}

function getRandomWord(exclude?: string): string {
  const pool = WORD_BANK.filter((w) => w !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] ?? WORD_BANK[0];
}

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(WORD_LENGTH).fill("absent");
  const remaining: Record<string, number> = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === target[i]) {
      result[i] = "correct";
    } else {
      remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = "present";
      remaining[ch] -= 1;
    }
  }

  return result;
}

const STATE_PRIORITY: Record<LetterState, number> = {
  empty: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function DailyWordGuessGame({ game }: { game: GameDefinition }) {
  const [mode, setMode] = useState<"daily" | "practice">("daily");
  const [target, setTarget] = useState<string>(() => getDailyWord());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const won = guesses.includes(target);
  const lost = !won && guesses.length >= MAX_GUESSES;
  const finished = won || lost;

  useEffect(() => {
    if (finished || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, isPaused]);

  const persistResult = useCallback(
    async (outcome: "win" | "loss", tries: number, duration: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "daily-word-guess",
            mode,
            outcome,
            durationSeconds: duration,
            movesCount: tries,
            metadata: { hintsUsed, wordLength: WORD_LENGTH },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [hintsUsed, mode],
  );

  const handleRestart = useCallback(
    (nextMode?: "daily" | "practice") => {
      const targetMode = nextMode ?? mode;
      setMode(targetMode);
      setTarget(targetMode === "daily" ? getDailyWord() : getRandomWord(target));
      setGuesses([]);
      setCurrentGuess("");
      setHintsUsed(0);
      setRevealedIndices([]);
      setStatusMsg(null);
      setElapsedSeconds(0);
      setIsPaused(false);
      savedRef.current = false;
      setSaveStatus("saving");
    },
    [mode, target],
  );

  const submitGuess = useCallback(() => {
    if (finished || isPaused) return;
    if (currentGuess.length < WORD_LENGTH) {
      setStatusMsg("Enter a 5-letter word.");
      return;
    }

    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    setCurrentGuess("");
    setStatusMsg(null);

    if (currentGuess === target) {
      void persistResult("win", nextGuesses.length, elapsedSeconds);
    } else if (nextGuesses.length >= MAX_GUESSES) {
      void persistResult("loss", nextGuesses.length, elapsedSeconds);
    }
  }, [
    currentGuess,
    elapsedSeconds,
    finished,
    guesses,
    isPaused,
    persistResult,
    target,
  ]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (finished || isPaused) return;
      if (key === "ENTER") {
        submitGuess();
        return;
      }
      if (key === "BACK" || key === "BACKSPACE") {
        setCurrentGuess((prev) => prev.slice(0, -1));
        setStatusMsg(null);
        return;
      }
      if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key);
        setStatusMsg(null);
      }
    },
    [currentGuess.length, finished, isPaused, submitGuess],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleKeyInput("ENTER");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleKeyInput("BACK");
      } else {
        const upper = e.key.toUpperCase();
        if (/^[A-Z]$/.test(upper)) {
          handleKeyInput(upper);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKeyInput]);

  const handleHint = () => {
    if (finished || isPaused || hintsUsed >= MAX_HINTS) return;
    const unrevealed: number[] = [];
    for (let i = 0; i < WORD_LENGTH; i++) {
      const alreadySolved = guesses.some((g) => g[i] === target[i]);
      if (!alreadySolved && !revealedIndices.includes(i)) {
        unrevealed.push(i);
      }
    }
    if (unrevealed.length === 0) {
      setStatusMsg("All letters are already known!");
      return;
    }
    const pick = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    setRevealedIndices((prev) => [...prev, pick]);
    setHintsUsed((prev) => prev + 1);
    setStatusMsg(`Hint: Letter #${pick + 1} is "${target[pick]}"`);
  };

  const keyStates = useMemo(() => {
    const map: Record<string, LetterState> = {};
    for (const guess of guesses) {
      const evals = evaluateGuess(guess, target);
      for (let i = 0; i < WORD_LENGTH; i++) {
        const ch = guess[i];
        const nextState = evals[i];
        const prevState = map[ch] ?? "empty";
        if (STATE_PRIORITY[nextState] > STATE_PRIORITY[prevState]) {
          map[ch] = nextState;
        }
      }
    }
    return map;
  }, [guesses, target]);

  const tileStyle = (state: LetterState, filled: boolean) => {
    if (state === "correct") {
      return "border-emerald-600 bg-emerald-600 text-white";
    }
    if (state === "present") {
      return "border-amber-500 bg-amber-500 text-white";
    }
    if (state === "absent") {
      return "border-slate-500/70 bg-slate-600/80 text-white";
    }
    return filled
      ? "border-primary bg-surface text-ink"
      : "border-line bg-surface-soft/70 text-ink";
  };

  const keyButtonStyle = (key: string) => {
    const state = keyStates[key] ?? "empty";
    if (state === "correct") return "bg-emerald-600 text-white border-emerald-600";
    if (state === "present") return "bg-amber-500 text-white border-amber-500";
    if (state === "absent") return "bg-slate-600/75 text-white border-slate-600";
    return "bg-surface-soft text-ink border-line hover:border-primary/50";
  };

  return (
    <GameShell
      game={game}
      modeLabel={mode === "daily" ? "Daily Puzzle" : "Practice Word"}
      elapsedSeconds={elapsedSeconds}
      movesCount={guesses.length}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onRestart={() => handleRestart()}
      toolbarExtra={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "daily" ? "primary" : "outline"}
            onClick={() => handleRestart("daily")}
          >
            Daily Word
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "practice" ? "primary" : "outline"}
            onClick={() => handleRestart("practice")}
          >
            Random Word
          </Button>
        </div>
      }
    >
      {finished ? (
        <MatchResultCard
          title={won ? "Word Cracked!" : `Out of Tries — Word was ${target}`}
          subtitle={
            won
              ? `Solved "${target}" in ${guesses.length} of ${MAX_GUESSES} tries.`
              : "Better luck on the next puzzle!"
          }
          badgeText={won ? "You Win" : "Game Over"}
          badgeTone={won ? "secondary" : "amber"}
          durationSeconds={elapsedSeconds}
          movesCount={guesses.length}
          extraLabel="Hints Used"
          extraValue={`${hintsUsed} / ${MAX_HINTS}`}
          saveStatus={saveStatus}
          onPlayAgain={() =>
            handleRestart(mode === "daily" ? "practice" : "practice")
          }
        />
      ) : (
        <Card className="mx-auto max-w-lg space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="primary">
                Try {Math.min(guesses.length + 1, MAX_GUESSES)} / {MAX_GUESSES}
              </Badge>
              {revealedIndices.length > 0 ? (
                <Badge tone="secondary">
                  Clues:{" "}
                  {revealedIndices
                    .map((idx) => `#${idx + 1}=${target[idx]}`)
                    .join(", ")}
                </Badge>
              ) : null}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={hintsUsed >= MAX_HINTS || isPaused}
              onClick={handleHint}
            >
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              Hint ({MAX_HINTS - hintsUsed})
            </Button>
          </div>

          {statusMsg ? (
            <p className="rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-center text-xs font-semibold text-primary">
              {statusMsg}
            </p>
          ) : null}

          <div className="mx-auto grid max-w-[300px] gap-2">
            {Array.from({ length: MAX_GUESSES }).map((_, rowIdx) => {
              const submitted = rowIdx < guesses.length;
              const isCurrent = rowIdx === guesses.length;
              const word = submitted
                ? guesses[rowIdx]
                : isCurrent
                  ? currentGuess
                  : "";
              const evals = submitted
                ? evaluateGuess(word, target)
                : Array<LetterState>(WORD_LENGTH).fill("empty");

              return (
                <div key={rowIdx} className="grid grid-cols-5 gap-2">
                  {Array.from({ length: WORD_LENGTH }).map((__, colIdx) => {
                    const ch = word[colIdx] ?? "";
                    const hintChar =
                      !submitted && !ch && revealedIndices.includes(colIdx)
                        ? target[colIdx]
                        : null;
                    return (
                      <div
                        key={colIdx}
                        className={`flex aspect-square items-center justify-center rounded-xl border-2 font-display text-xl font-extrabold uppercase transition ${tileStyle(
                          evals[colIdx],
                          Boolean(ch),
                        )}`}
                      >
                        {ch || (
                          <span className="text-sm text-primary/45">
                            {hintChar}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-1">
            {KEYBOARD_ROWS.map((row, idx) => (
              <div key={idx} className="flex justify-center gap-1 sm:gap-1.5">
                {row.map((key) => {
                  const isWide = key === "ENTER" || key === "BACK";
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isPaused}
                      onClick={() => handleKeyInput(key)}
                      className={`flex h-11 items-center justify-center rounded-lg border font-display text-xs font-bold transition active:scale-95 sm:h-12 sm:text-sm ${
                        isWide ? "px-2.5 sm:px-3.5" : "flex-1 max-w-[40px]"
                      } ${keyButtonStyle(key)}`}
                    >
                      {key === "BACK" ? (
                        <Delete className="h-4 w-4" aria-label="Backspace" />
                      ) : (
                        key
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </Card>
      )}
    </GameShell>
  );
}
