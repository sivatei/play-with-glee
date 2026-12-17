"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, Heart, Lightbulb, Pencil } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useSavedGameDraft } from "@/lib/games/saved-game";
import {
  findSudokuConflicts,
  generateSudokuPuzzle,
  isSudokuSolved,
  type SudokuDifficulty,
  type SudokuPuzzle,
} from "@/lib/games/sudoku";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";
import { PausedGameCard } from "./PausedGameCard";

interface SavedSudokuDraft {
  difficulty: SudokuDifficulty;
  puzzleData: SudokuPuzzle;
  board: number[][];
  notes: number[][][];
  movesCount: number;
  mistakes: number;
  hintsUsed?: number;
  elapsedSeconds: number;
}

const MAX_HINTS = 3;

function createEmptyNotes(): number[][][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => []),
  );
}

export function SudokuGame({ game }: { game: GameDefinition }) {
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>("easy");
  const [puzzleData, setPuzzleData] = useState(() =>
    generateSudokuPuzzle("easy"),
  );
  const [board, setBoard] = useState<number[][]>(() =>
    puzzleData.puzzle.map((row) => [...row]),
  );
  const [notes, setNotes] = useState<number[][][]>(createEmptyNotes);
  const [selected, setSelected] = useState<[number, number] | null>([0, 0]);
  const [notesMode, setNotesMode] = useState(false);
  const [movesCount, setMovesCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [solved, setSolved] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const { saved, save, clear } = useSavedGameDraft<SavedSudokuDraft>("sudoku");
  const showResumePrompt =
    !solved && !resumeDismissed && saved !== null && movesCount === 0;
  const tooManyMistakes = !solved && mistakes >= 3;
  const effectivelyPaused = isPaused || showResumePrompt || tooManyMistakes;

  const conflicts = useMemo(() => findSudokuConflicts(board), [board]);

  const startNewGame = useCallback(
    (nextDifficulty: SudokuDifficulty) => {
      clear();
      const next = generateSudokuPuzzle(nextDifficulty);
      setDifficulty(nextDifficulty);
      setPuzzleData(next);
      setBoard(next.puzzle.map((row) => [...row]));
      setNotes(createEmptyNotes());
      setSelected([0, 0]);
      setNotesMode(false);
      setMovesCount(0);
      setMistakes(0);
      setHintsUsed(0);
      setElapsedSeconds(0);
      setSolved(false);
      setIsPaused(false);
      setResumeDismissed(true);
      setSaveStatus("saving");
      savedRef.current = false;
    },
    [clear],
  );

  const handleContinueSaved = useCallback(() => {
    if (!saved) {
      setIsPaused(false);
      return;
    }
    setDifficulty(saved.difficulty);
    setPuzzleData(saved.puzzleData);
    setBoard(saved.board);
    setNotes(saved.notes);
    setMovesCount(saved.movesCount);
    setMistakes(saved.mistakes ?? 0);
    setHintsUsed(saved.hintsUsed ?? 0);
    setElapsedSeconds(saved.elapsedSeconds);
    setResumeDismissed(true);
    setIsPaused(false);
  }, [saved]);

  useEffect(() => {
    if (solved || effectivelyPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [effectivelyPaused, solved]);

  useEffect(() => {
    if (solved) {
      clear();
      return;
    }
    if (movesCount > 0) {
      save({
        difficulty,
        puzzleData,
        board,
        notes,
        movesCount,
        mistakes,
        hintsUsed,
        elapsedSeconds,
      });
    }
  }, [board, clear, difficulty, elapsedSeconds, hintsUsed, mistakes, movesCount, notes, puzzleData, save, solved]);

  const persistCompletion = useCallback(
    async (finalSeconds: number, finalMoves: number, diff: SudokuDifficulty) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "sudoku",
            mode: "solo",
            outcome: "completed",
            durationSeconds: finalSeconds,
            movesCount: finalMoves,
            metadata: { difficulty: diff },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [],
  );

  const placeNumber = useCallback(
    (num: number) => {
      if (solved || effectivelyPaused || !selected) return;
      const [r, c] = selected;
      if (puzzleData.given[r][c]) return;

      if (notesMode && num !== 0) {
        setNotes((prev) => {
          const copy = prev.map((row) => row.map((cell) => [...cell]));
          const cellNotes = copy[r][c];
          copy[r][c] = cellNotes.includes(num)
            ? cellNotes.filter((n) => n !== num)
            : [...cellNotes, num].sort((a, b) => a - b);
          return copy;
        });
        return;
      }

      if (num !== 0 && board[r][c] !== num && num !== puzzleData.solution[r][c]) {
        setMistakes((prev) => prev + 1);
      }

      const nextMoves = movesCount + 1;
      const nextBoard = board.map((row) => [...row]);
      nextBoard[r][c] = num;

      setBoard(nextBoard);
      setMovesCount(nextMoves);
      setNotes((prev) => {
        const copy = prev.map((row) => row.map((cell) => [...cell]));
        copy[r][c] = [];
        return copy;
      });

      if (isSudokuSolved(nextBoard)) {
        setSolved(true);
        void persistCompletion(elapsedSeconds, nextMoves, difficulty);
      }
    },
    [
      board,
      difficulty,
      effectivelyPaused,
      elapsedSeconds,
      movesCount,
      notesMode,
      persistCompletion,
      puzzleData.given,
      puzzleData.solution,
      selected,
      solved,
    ],
  );

  const handleHint = useCallback(() => {
    if (solved || effectivelyPaused || !selected || hintsUsed >= MAX_HINTS) {
      return;
    }
    const [r, c] = selected;
    if (puzzleData.given[r][c] || board[r][c] === puzzleData.solution[r][c]) {
      return;
    }
    setHintsUsed((prev) => prev + 1);
    placeNumber(puzzleData.solution[r][c]);
  }, [
    board,
    effectivelyPaused,
    hintsUsed,
    placeNumber,
    puzzleData.given,
    puzzleData.solution,
    selected,
    solved,
  ]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (solved) return;
      if (event.key >= "1" && event.key <= "9") {
        event.preventDefault();
        placeNumber(Number(event.key));
        return;
      }
      if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
        event.preventDefault();
        placeNumber(0);
        return;
      }
      if (!selected) return;
      const [r, c] = selected;
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelected([(r + 8) % 9, c]);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelected([(r + 1) % 9, c]);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelected([r, (c + 8) % 9]);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelected([r, (c + 1) % 9]);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [placeNumber, selected, solved]);

  const selectedValue = selected ? board[selected[0]][selected[1]] : 0;

  return (
    <GameShell
      game={game}
      modeLabel={`Solo · ${difficulty}`}
      elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
      movesCount={showResumePrompt && saved ? saved.movesCount : movesCount}
      isPaused={effectivelyPaused}
      onTogglePause={
        solved || showResumePrompt
          ? undefined
          : () => setIsPaused((prev) => !prev)
      }
      onRestart={() => startNewGame(difficulty)}
      toolbarExtra={
        <div className="flex items-center gap-1 rounded-full border border-line bg-surface-soft/70 p-1">
          {(["easy", "medium", "hard"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => startNewGame(level)}
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                difficulty === level
                  ? "bg-secondary text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      }
    >
      {solved ? (
        <MatchResultCard
          title="Sudoku Solved!"
          subtitle={`Great logic! You completed the ${difficulty} puzzle.`}
          badgeText="Puzzle Complete"
          badgeTone="secondary"
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Difficulty"
          extraValue={difficulty.toUpperCase()}
          saveStatus={saveStatus}
          onPlayAgain={() => startNewGame(difficulty)}
        />
      ) : null}

      {tooManyMistakes ? (
        <Card className="mx-auto max-w-md space-y-4 text-center">
          <h2 className="font-display text-2xl font-extrabold text-primary">
            3 Mistakes Reached
          </h2>
          <p className="text-sm text-muted">
            Careful! You made 3 wrong placements on this board.
          </p>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => startNewGame(difficulty)}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              New Game
            </button>
          </div>
        </Card>
      ) : effectivelyPaused && !solved ? (
        <PausedGameCard
          isSavedResume={showResumePrompt}
          elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
          movesCount={showResumePrompt && saved ? saved.movesCount : movesCount}
          onContinue={
            showResumePrompt ? handleContinueSaved : () => setIsPaused(false)
          }
          onRestart={() => startNewGame(difficulty)}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* 9x9 Sudoku Grid */}
        <Card className="p-2.5 sm:p-5 lg:col-span-7">
          <div
            role="grid"
            aria-label="Sudoku 9 by 9 grid"
            className="mx-auto grid max-w-md grid-cols-9 overflow-hidden rounded-2xl border-2 border-ink/50 bg-canvas"
          >
            {board.map((row, r) =>
              row.map((val, c) => {
                const isSelected =
                  selected !== null && selected[0] === r && selected[1] === c;
                const isGiven = puzzleData.given[r][c];
                const isWrongEntry =
                  val !== 0 && !isGiven && val !== puzzleData.solution[r][c];
                const hasConflict = conflicts[r][c] || isWrongEntry;
                const sameNumber =
                  selectedValue !== 0 && val === selectedValue && !isSelected;
                const sameLine =
                  selected !== null &&
                  !isSelected &&
                  (selected[0] === r || selected[1] === c);

                const borderRight =
                  c === 2 || c === 5
                    ? "border-r-2 border-r-ink/50"
                    : "border-r border-r-line";
                const borderBottom =
                  r === 2 || r === 5
                    ? "border-b-2 border-b-ink/50"
                    : "border-b border-b-line";

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => setSelected([r, c])}
                    aria-label={`Row ${r + 1} Column ${c + 1}${val ? `, value ${val}` : ", empty"}`}
                    className={`aspect-square flex items-center justify-center text-base font-bold transition-colors sm:text-xl ${borderRight} ${borderBottom} ${
                      isSelected && hasConflict
                        ? "bg-rose-500/25 ring-2 ring-inset ring-rose-500"
                        : isSelected
                          ? "bg-primary/25 ring-2 ring-inset ring-primary"
                          : hasConflict
                            ? "bg-rose-500/18"
                            : sameNumber
                              ? "bg-secondary/20"
                              : sameLine
                                ? "bg-surface-soft/80"
                                : "bg-surface"
                    } ${
                      isGiven
                        ? "font-extrabold text-ink"
                        : hasConflict
                          ? "font-extrabold text-rose-500 dark:text-rose-400"
                          : "text-indigo"
                    }`}
                  >
                    {val !== 0 ? (
                      val
                    ) : notes[r][c].length > 0 ? (
                      <span className="grid grid-cols-3 gap-0.5 text-[9px] leading-none font-semibold text-muted sm:text-[10px]">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <span key={n} className="text-center">
                            {notes[r][c].includes(n) ? n : ""}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              }),
            )}
          </div>
        </Card>

        {/* Controls & Number Pad */}
        <Card className="space-y-3 p-3.5 sm:p-5 lg:col-span-5 lg:space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="font-display text-base font-extrabold text-ink lg:text-lg">
                Controls
              </h2>
              <p className="hidden text-xs text-muted lg:block">
                Tap a cell and choose 1–9.
              </p>
            </div>
            <div
              className="flex items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3 py-1"
              aria-label={`${Math.max(0, 3 - mistakes)} of 3 hearts remaining`}
              title={`${Math.max(0, 3 - mistakes)} of 3 hearts remaining`}
            >
              {[0, 1, 2].map((index) => {
                const active = index < 3 - mistakes;
                return (
                  <Heart
                    key={index}
                    className={`h-4 w-4 transition-all lg:h-5 lg:w-5 ${
                      active
                        ? "fill-rose-500 text-rose-500 drop-shadow-sm"
                        : "fill-transparent text-muted/35"
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-9 gap-1 sm:gap-1.5 lg:grid-cols-3 lg:gap-2.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                disabled={solved}
                onClick={() => placeNumber(num)}
                className="rounded-xl border border-line bg-surface-soft/70 py-2 font-display text-base font-extrabold text-ink transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50 sm:text-lg lg:rounded-2xl lg:py-3 lg:text-xl"
              >
                {num}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setNotesMode((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                notesMode
                  ? "border-indigo bg-indigo/15 text-indigo"
                  : "border-line bg-surface text-ink hover:bg-surface-soft"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Notes {notesMode ? "On" : "Off"}
            </button>

            <button
              type="button"
              disabled={solved}
              onClick={() => placeNumber(0)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-3 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft disabled:opacity-50"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Erase
            </button>

            <button
              type="button"
              disabled={solved || hintsUsed >= MAX_HINTS}
              onClick={handleHint}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-3 py-2.5 text-xs font-semibold text-ink hover:bg-surface-soft disabled:opacity-50"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              Hint ({MAX_HINTS - hintsUsed})
            </button>
          </div>
        </Card>
      </div>
      )}
    </GameShell>
  );
}
