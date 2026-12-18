"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  checkConnectFourWinner,
  chooseBotColumn,
  COLS,
  createEmptyBoard,
  dropDisc,
  getAvailableRow,
  isBoardFull,
  type CellValue,
  type PlayerNumber,
  type WinResult,
} from "@/lib/games/connect-four";
import { useSavedGameDraft } from "@/lib/games/saved-game";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";
import { PausedGameCard } from "./PausedGameCard";

type ConnectFourMode = "vs-bot" | "local-1v1";

interface SavedConnectFourDraft {
  playMode: ConnectFourMode;
  board: CellValue[][];
  currentPlayer: PlayerNumber;
  movesCount: number;
  elapsedSeconds: number;
}

export function ConnectFourGame({ game }: { game: GameDefinition }) {
  const [playMode, setPlayMode] = useState<ConnectFourMode>("vs-bot");
  const [board, setBoard] = useState<CellValue[][]>(createEmptyBoard);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerNumber>(1);
  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const gameOver = winResult !== null || isDraw;
  const { saved, save, clear } =
    useSavedGameDraft<SavedConnectFourDraft>("connect-four");
  const showResumePrompt =
    !gameOver && !resumeDismissed && saved !== null && movesCount === 0;
  const effectivelyPaused = isPaused || showResumePrompt;

  const winningKeySet = useMemo(() => {
    const set = new Set<string>();
    if (winResult) {
      for (const [r, c] of winResult.line) {
        set.add(`${r}-${c}`);
      }
    }
    return set;
  }, [winResult]);

  const startNewGame = useCallback(
    (nextMode: ConnectFourMode) => {
      clear();
      setPlayMode(nextMode);
      setBoard(createEmptyBoard());
      setCurrentPlayer(1);
      setWinResult(null);
      setIsDraw(false);
      setMovesCount(0);
      setElapsedSeconds(0);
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
    setPlayMode(saved.playMode);
    setBoard(saved.board);
    setCurrentPlayer(saved.currentPlayer);
    setMovesCount(saved.movesCount);
    setElapsedSeconds(saved.elapsedSeconds);
    setResumeDismissed(true);
    setIsPaused(false);
  }, [saved]);

  useEffect(() => {
    if (gameOver || effectivelyPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [effectivelyPaused, gameOver]);

  useEffect(() => {
    if (gameOver) {
      clear();
      return;
    }
    if (movesCount > 0) {
      save({
        playMode,
        board,
        currentPlayer,
        movesCount,
        elapsedSeconds,
      });
    }
  }, [board, clear, currentPlayer, elapsedSeconds, gameOver, movesCount, playMode, save]);

  const persistResult = useCallback(
    async (
      outcome: "win" | "loss" | "draw" | "completed",
      finalSeconds: number,
      finalMoves: number,
      mode: ConnectFourMode,
      winner: PlayerNumber | null,
    ) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "connect-four",
            mode,
            outcome,
            durationSeconds: finalSeconds,
            movesCount: finalMoves,
            metadata: { winner },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [],
  );

  const applyMove = useCallback(
    (col: number, actor: PlayerNumber) => {
      if (gameOver || actor !== currentPlayer) return;

      const result = dropDisc(board, col, actor);
      if (!result) return;

      const nextMoves = movesCount + 1;
      setBoard(result.nextBoard);
      setMovesCount(nextMoves);

      const winnerCheck = checkConnectFourWinner(result.nextBoard);
      if (winnerCheck) {
        setWinResult(winnerCheck);
        const outcome =
          playMode === "vs-bot"
            ? winnerCheck.winner === 1
              ? "win"
              : "loss"
            : "completed";
        void persistResult(
          outcome,
          elapsedSeconds,
          nextMoves,
          playMode,
          winnerCheck.winner,
        );
        return;
      }

      if (isBoardFull(result.nextBoard)) {
        setIsDraw(true);
        void persistResult("draw", elapsedSeconds, nextMoves, playMode, null);
        return;
      }

      setCurrentPlayer(actor === 1 ? 2 : 1);
    },
    [
      board,
      currentPlayer,
      elapsedSeconds,
      gameOver,
      movesCount,
      persistResult,
      playMode,
    ],
  );

  const botStepRef = useRef<() => void>(() => {});
  useEffect(() => {
    botStepRef.current = () => {
      const botCol = chooseBotColumn(board, 2);
      if (botCol !== -1) {
        applyMove(botCol, 2);
      }
    };
  });

  // Computer opponent turn in vs-bot mode (2–4s)
  useEffect(() => {
    if (playMode !== "vs-bot" || gameOver || effectivelyPaused || currentPlayer !== 2) {
      return;
    }

    const delayMs = 2000 + Math.floor(Math.random() * 2000);
    const timer = window.setTimeout(() => {
      botStepRef.current();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [currentPlayer, effectivelyPaused, gameOver, playMode]);

  const resultSummary = useMemo(() => {
    if (isDraw) {
      return {
        title: "Draw Game!",
        subtitle: "Every slot is filled with no four-in-a-row.",
        badgeText: "Draw",
        badgeTone: "amber" as const,
        extraValue: "Tie",
      };
    }
    if (winResult?.winner === 1) {
      return {
        title:
          playMode === "vs-bot" ? "You Won!" : "Player 1 (Coral) Wins!",
        subtitle: "Four in a row connected cleanly.",
        badgeText: "Victory",
        badgeTone: "secondary" as const,
        extraValue: playMode === "vs-bot" ? "You" : "Player 1",
      };
    }
    return {
      title:
        playMode === "vs-bot"
          ? "Computer Wins!"
          : "Player 2 (Teal) Wins!",
      subtitle:
        playMode === "vs-bot"
          ? "The bot connected four first — try another round!"
          : "Player 2 connected four in a row.",
      badgeText: "Match Complete",
      badgeTone: "primary" as const,
      extraValue: playMode === "vs-bot" ? "Computer" : "Player 2",
    };
  }, [isDraw, playMode, winResult]);

  return (
    <GameShell
      game={game}
      modeLabel={playMode === "vs-bot" ? "1v1 · vs. Computer" : "Local 1v1"}
      elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
      movesCount={showResumePrompt && saved ? saved.movesCount : movesCount}
      isPaused={effectivelyPaused}
      onTogglePause={
        gameOver || showResumePrompt
          ? undefined
          : () => setIsPaused((prev) => !prev)
      }
      onRestart={() => startNewGame(playMode)}
      toolbarExtra={
        <div className="flex items-center gap-1 rounded-full border border-line bg-surface-soft/70 p-1">
          <button
            type="button"
            onClick={() => startNewGame("vs-bot")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              playMode === "vs-bot"
                ? "bg-primary text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            vs. Bot
          </button>
          <button
            type="button"
            onClick={() => startNewGame("local-1v1")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              playMode === "local-1v1"
                ? "bg-primary text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Local 1v1
          </button>
        </div>
      }
    >
      {gameOver ? (
        <MatchResultCard
          title={resultSummary.title}
          subtitle={resultSummary.subtitle}
          badgeText={resultSummary.badgeText}
          badgeTone={resultSummary.badgeTone}
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Winner"
          extraValue={resultSummary.extraValue}
          saveStatus={saveStatus}
          onPlayAgain={() => startNewGame(playMode)}
        />
      ) : null}

      {effectivelyPaused && !gameOver ? (
        <PausedGameCard
          isSavedResume={showResumePrompt}
          elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
          movesCount={showResumePrompt && saved ? saved.movesCount : movesCount}
          onContinue={
            showResumePrompt ? handleContinueSaved : () => setIsPaused(false)
          }
          onRestart={() => startNewGame(playMode)}
        />
      ) : (
        <Card className="space-y-5">
        {/* Turn Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-4 w-4 rounded-full ${
                currentPlayer === 1 ? "bg-primary" : "bg-secondary"
              }`}
              aria-hidden="true"
            />
            <span className="font-display text-lg font-extrabold text-ink">
              {gameOver
                ? resultSummary.title
                : currentPlayer === 1
                  ? playMode === "vs-bot"
                    ? "Your Turn (Coral)"
                    : "Player 1 Turn (Coral)"
                  : playMode === "vs-bot"
                    ? "Computer Thinking..."
                    : "Player 2 Turn (Teal)"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Badge tone="primary">P1: Coral</Badge>
            <Badge tone="secondary">
              {playMode === "vs-bot" ? "Bot: Teal" : "P2: Teal"}
            </Badge>
          </div>
        </div>

        {/* Interactive 7x6 Board */}
        <div className="mx-auto max-w-lg space-y-2">
          {/* Column Drop Buttons */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {Array.from({ length: COLS }, (_, col) => {
              const colOpen = getAvailableRow(board, col) !== -1;
              const disabled =
                gameOver ||
                !colOpen ||
                (playMode === "vs-bot" && currentPlayer === 2);
              return (
                <button
                  key={col}
                  type="button"
                  disabled={disabled}
                  onClick={() => applyMove(col, currentPlayer)}
                  aria-label={`Drop disc in column ${col + 1}`}
                  className="rounded-full border border-line bg-surface-soft py-1.5 text-xs font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 disabled:opacity-40"
                >
                  ↓ {col + 1}
                </button>
              );
            })}
          </div>

          {/* 6x7 Grid */}
          <div
            role="grid"
            aria-label="Connect Four board"
            className="grid grid-cols-7 gap-1.5 rounded-3xl border border-line bg-indigo/15 p-2.5 sm:gap-2.5 sm:p-4"
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                const isWinningCell = winningKeySet.has(`${r}-${c}`);
                const canClick =
                  !gameOver &&
                  getAvailableRow(board, c) !== -1 &&
                  !(playMode === "vs-bot" && currentPlayer === 2);

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!canClick}
                    onClick={() => applyMove(c, currentPlayer)}
                    aria-label={`Row ${r + 1} Column ${c + 1}${
                      cell === 1
                        ? ", Player 1 disc"
                        : cell === 2
                          ? ", Player 2 disc"
                          : ", empty"
                    }`}
                    className={`aspect-square rounded-full border transition-all ${
                      cell === 1
                        ? "border-primary bg-primary shadow-sm"
                        : cell === 2
                          ? "border-secondary bg-secondary shadow-sm"
                          : "border-line bg-canvas hover:border-primary/40"
                    } ${
                      isWinningCell
                        ? "ring-4 ring-amber ring-offset-2 ring-offset-canvas scale-105"
                        : ""
                    }`}
                  />
                );
              }),
            )}
          </div>
        </div>
      </Card>
      )}
    </GameShell>
  );
}
