"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  applyChessMove,
  createInitialChessState,
  getLegalChessMoves,
  isInCheck,
  pickBotChessMove,
  type ChessColor,
  type ChessCoord,
  type ChessMove,
  type ChessState,
} from "@/lib/games/chess";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";
import { ChessPieceSvg } from "./ChessPieceSvg";

type PlayMode = "vs-bot" | "local-2p";

const PROMO_CHOICES: Array<{ type: "q" | "r" | "b" | "n"; label: string }> = [
  { type: "q", label: "Queen" },
  { type: "r", label: "Rook" },
  { type: "b", label: "Bishop" },
  { type: "n", label: "Knight" },
];

export function ChessGame({ game }: { game: GameDefinition }) {
  const [playMode, setPlayMode] = useState<PlayMode>("vs-bot");
  const [state, setState] = useState<ChessState>(() =>
    createInitialChessState(),
  );
  const [selected, setSelected] = useState<ChessCoord | null>(null);
  const [pendingPromo, setPendingPromo] = useState<ChessMove[] | null>(null);
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const legalMoves = useMemo(() => getLegalChessMoves(state), [state]);
  const inCheck = useMemo(
    () => isInCheck(state.board, state.turn),
    [state.board, state.turn],
  );
  const isCheckmate = legalMoves.length === 0 && inCheck;
  const isStalemate =
    (legalMoves.length === 0 && !inCheck) || state.halfmoveClock >= 100;
  const finished = isCheckmate || isStalemate;
  const winner: ChessColor | null = isCheckmate
    ? state.turn === "w"
      ? "b"
      : "w"
    : null;

  useEffect(() => {
    if (finished || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, isPaused]);

  const persistResult = useCallback(
    async (
      outcome: "win" | "loss" | "draw",
      moves: number,
      duration: number,
    ) => {
      if (savedRef.current) return;
      savedRef.current = true;
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "chess",
            mode: playMode,
            outcome,
            durationSeconds: duration,
            movesCount: moves,
            metadata: { checkmate: isCheckmate, stalemate: isStalemate },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [isCheckmate, isStalemate, playMode],
  );

  useEffect(() => {
    if (!finished) return;
    const outcome = winner === null ? "draw" : winner === "w" ? "win" : "loss";
    const id = window.setTimeout(() => {
      void persistResult(outcome, movesCount, elapsedSeconds);
    }, 0);
    return () => window.clearTimeout(id);
  }, [elapsedSeconds, finished, movesCount, persistResult, winner]);

  const commitMove = useCallback((move: ChessMove) => {
    setState((prev) => applyChessMove(prev, move));
    setMovesCount((m) => m + 1);
    setSelected(null);
    setPendingPromo(null);
  }, []);

  // Bot turn (Black)
  useEffect(() => {
    if (
      playMode !== "vs-bot" ||
      state.turn !== "b" ||
      finished ||
      isPaused ||
      pendingPromo
    ) {
      return;
    }

    const delayMs = 2000 + Math.floor(Math.random() * 3500);
    const timer = window.setTimeout(() => {
      const botMove = pickBotChessMove(state);
      if (botMove) {
        commitMove(botMove);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [commitMove, finished, isPaused, pendingPromo, playMode, state]);

  const handleSquareClick = (r: number, c: number) => {
    if (finished || isPaused || pendingPromo) return;
    if (playMode === "vs-bot" && state.turn === "b") return;

    if (selected) {
      const matching = legalMoves.filter(
        (m) =>
          m.from.r === selected.r &&
          m.from.c === selected.c &&
          m.to.r === r &&
          m.to.c === c,
      );
      if (matching.length === 1) {
        commitMove(matching[0]);
        return;
      }
      if (matching.length > 1) {
        setPendingPromo(matching);
        return;
      }
    }

    const piece = state.board[r][c];
    if (piece && piece.color === state.turn) {
      const hasMoves = legalMoves.some((m) => m.from.r === r && m.from.c === c);
      setSelected(hasMoves ? { r, c } : null);
    } else {
      setSelected(null);
    }
  };

  const handleRestart = (nextMode?: PlayMode) => {
    setPlayMode(nextMode ?? playMode);
    setState(createInitialChessState());
    setSelected(null);
    setPendingPromo(null);
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    savedRef.current = false;
    setSaveStatus("saving");
  };

  const resultTitle = isCheckmate
    ? winner === "w"
      ? "Checkmate — White Wins!"
      : playMode === "vs-bot"
        ? "Checkmate — Bot Wins!"
        : "Checkmate — Black Wins!"
    : "Draw by Stalemate";

  return (
    <GameShell
      game={game}
      modeLabel={playMode === "vs-bot" ? "1v1 vs Bot" : "2P Pass & Play"}
      elapsedSeconds={elapsedSeconds}
      movesCount={movesCount}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onRestart={() => handleRestart()}
      toolbarExtra={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={playMode === "vs-bot" ? "primary" : "outline"}
            onClick={() => handleRestart("vs-bot")}
          >
            vs Bot
          </Button>
          <Button
            type="button"
            size="sm"
            variant={playMode === "local-2p" ? "primary" : "outline"}
            onClick={() => handleRestart("local-2p")}
          >
            2P Local
          </Button>
        </div>
      }
    >
      {finished ? (
        <MatchResultCard
          title={resultTitle}
          subtitle={`Match finished in ${movesCount} moves.`}
          badgeText={
            winner === "w" ? "You Win" : winner === "b" ? "Defeat" : "Draw"
          }
          badgeTone={winner === "w" ? "secondary" : "amber"}
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Captures"
          extraValue={`${state.capturedByWhite.length} / ${state.capturedByBlack.length}`}
          saveStatus={saveStatus}
          onPlayAgain={() => handleRestart()}
        />
      ) : (
        <Card className="mx-auto max-w-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone={state.turn === "w" ? "primary" : "amber"}>
                {state.turn === "w"
                  ? "White's Turn"
                  : playMode === "vs-bot"
                    ? "Bot (Black)..."
                    : "Black's Turn"}
              </Badge>
              {inCheck ? <Badge tone="amber">Check!</Badge> : null}
            </div>
            <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-muted">
              <span>Captured:</span>
              {state.capturedByWhite.map((p, idx) => (
                <ChessPieceSvg
                  key={`w-${idx}`}
                  type={p.type}
                  color={p.color}
                  className="h-4 w-4"
                />
              ))}
              {state.capturedByBlack.map((p, idx) => (
                <ChessPieceSvg
                  key={`b-${idx}`}
                  type={p.type}
                  color={p.color}
                  className="h-4 w-4"
                />
              ))}
            </div>
          </div>

          {pendingPromo ? (
            <div className="rounded-2xl border border-primary/40 bg-primary/10 p-3 text-center">
              <p className="mb-2 text-xs font-bold text-ink">
                Promote pawn to:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {PROMO_CHOICES.map((choice) => {
                  const move = pendingPromo.find(
                    (m) => m.promotion === choice.type,
                  );
                  if (!move) return null;
                  return (
                    <Button
                      key={choice.type}
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => commitMove(move)}
                    >
                      <ChessPieceSvg
                        type={choice.type}
                        color={state.turn}
                        className="h-5 w-5"
                      />
                      {choice.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mx-auto grid max-w-[420px] grid-cols-8 overflow-hidden rounded-2xl border-2 border-line">
            {state.board.map((row, r) =>
              row.map((piece, c) => {
                const isDark = (r + c) % 2 === 1;
                const isSelected = selected?.r === r && selected?.c === c;
                const isDest =
                  selected !== null &&
                  legalMoves.some(
                    (m) =>
                      m.from.r === selected.r &&
                      m.from.c === selected.c &&
                      m.to.r === r &&
                      m.to.c === c,
                  );
                const isKingInCheck =
                  inCheck &&
                  piece?.type === "k" &&
                  piece.color === state.turn;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={isPaused}
                    onClick={() => handleSquareClick(r, c)}
                    className={`relative flex aspect-square items-center justify-center text-2xl transition sm:text-3xl ${
                      isKingInCheck
                        ? "bg-rose-500/75"
                        : isSelected
                          ? "bg-primary/45"
                          : isDark
                            ? "bg-slate-600/80 hover:bg-slate-600"
                            : "bg-slate-200 dark:bg-slate-300/85 hover:opacity-90"
                    }`}
                  >
                    {isDest && !piece ? (
                      <span className="h-3 w-3 rounded-full bg-emerald-500/85" />
                    ) : null}
                    {isDest && piece ? (
                      <span className="pointer-events-none absolute inset-1 rounded-full border-2 border-emerald-500" />
                    ) : null}
                    {piece ? (
                      <ChessPieceSvg
                        type={piece.type}
                        color={piece.color}
                        className="h-[82%] w-[82%]"
                      />
                    ) : null}
                  </button>
                );
              }),
            )}
          </div>
        </Card>
      )}
    </GameShell>
  );
}
