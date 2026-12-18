"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Crown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

type Player = 1 | 2;
type PlayMode = "vs-bot" | "local-2p";

interface CheckerPiece {
  player: Player;
  isKing: boolean;
}

type Board = (CheckerPiece | null)[][];

interface Coord {
  r: number;
  c: number;
}

interface MoveOption {
  from: Coord;
  to: Coord;
  captured: Coord | null;
}

function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 3) board[r][c] = { player: 2, isKing: false };
        else if (r > 4) board[r][c] = { player: 1, isKing: false };
      }
    }
  }
  return board;
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function getPieceMoves(
  board: Board,
  r: number,
  c: number,
): { steps: MoveOption[]; captures: MoveOption[] } {
  const piece = board[r][c];
  if (!piece) return { steps: [], captures: [] };

  const dirs = piece.isKing
    ? [-1, 1]
    : piece.player === 1
      ? [-1]
      : [1];

  const steps: MoveOption[] = [];
  const captures: MoveOption[] = [];

  for (const dr of dirs) {
    for (const dc of [-1, 1]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;

      const target = board[nr][nc];
      if (!target) {
        steps.push({ from: { r, c }, to: { r: nr, c: nc }, captured: null });
      } else if (target.player !== piece.player) {
        const jr = nr + dr;
        const jc = nc + dc;
        if (inBounds(jr, jc) && !board[jr][jc]) {
          captures.push({
            from: { r, c },
            to: { r: jr, c: jc },
            captured: { r: nr, c: nc },
          });
        }
      }
    }
  }

  return { steps, captures };
}

function getLegalMovesForPlayer(
  board: Board,
  player: Player,
  lockedPiece: Coord | null,
): MoveOption[] {
  if (lockedPiece) {
    return getPieceMoves(board, lockedPiece.r, lockedPiece.c).captures;
  }

  const allCaptures: MoveOption[] = [];
  const allSteps: MoveOption[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.player !== player) continue;
      const { steps, captures } = getPieceMoves(board, r, c);
      allCaptures.push(...captures);
      allSteps.push(...steps);
    }
  }

  return allCaptures.length > 0 ? allCaptures : allSteps;
}

export function CheckersGame({ game }: { game: GameDefinition }) {
  const [playMode, setPlayMode] = useState<PlayMode>("vs-bot");
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1);
  const [selected, setSelected] = useState<Coord | null>(null);
  const [lockedPiece, setLockedPiece] = useState<Coord | null>(null);
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const legalMoves = useMemo(
    () =>
      winner ? [] : getLegalMovesForPlayer(board, currentPlayer, lockedPiece),
    [board, currentPlayer, lockedPiece, winner],
  );

  useEffect(() => {
    if (winner || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, winner]);

  const persistResult = useCallback(
    async (winPlayer: Player, moves: number, duration: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "checkers",
            mode: playMode,
            outcome: winPlayer === 1 ? "win" : "loss",
            durationSeconds: duration,
            movesCount: moves,
            metadata: { winner: winPlayer },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [playMode],
  );

  const executeMove = useCallback(
    (move: MoveOption) => {
      const nextBoard = board.map((row) =>
        row.map((cell) => (cell ? { ...cell } : null)),
      );
      const moving = nextBoard[move.from.r][move.from.c];
      if (!moving) return;

      nextBoard[move.from.r][move.from.c] = null;
      if (move.captured) {
        nextBoard[move.captured.r][move.captured.c] = null;
      }

      const reachedKingRow =
        (moving.player === 1 && move.to.r === 0) ||
        (moving.player === 2 && move.to.r === 7);
      const crownedNow = !moving.isKing && reachedKingRow;
      nextBoard[move.to.r][move.to.c] = {
        player: moving.player,
        isKing: moving.isKing || reachedKingRow,
      };

      const nextMoves = movesCount + 1;
      setBoard(nextBoard);
      setMovesCount(nextMoves);

      if (move.captured && !crownedNow) {
        const chainCaptures = getPieceMoves(
          nextBoard,
          move.to.r,
          move.to.c,
        ).captures;
        if (chainCaptures.length > 0) {
          setLockedPiece(move.to);
          setSelected(move.to);
          return;
        }
      }

      setLockedPiece(null);
      setSelected(null);

      const nextPlayer: Player = currentPlayer === 1 ? 2 : 1;
      const opponentMoves = getLegalMovesForPlayer(nextBoard, nextPlayer, null);
      if (opponentMoves.length === 0) {
        setWinner(currentPlayer);
        void persistResult(currentPlayer, nextMoves, elapsedSeconds);
        return;
      }

      setCurrentPlayer(nextPlayer);
    },
    [board, currentPlayer, elapsedSeconds, movesCount, persistResult],
  );

  const botStepRef = useRef<() => void>(() => {});
  useEffect(() => {
    botStepRef.current = () => {
      if (legalMoves.length === 0) return;
      const scored = legalMoves.map((m) => {
        let score = Math.random() * 2;
        if (m.captured) score += 10;
        if (m.to.r === 7) score += 6;
        if (m.to.c >= 2 && m.to.c <= 5) score += 1.5;
        return { m, score };
      });
      scored.sort((a, b) => b.score - a.score);
      executeMove(scored[0].m);
    };
  });

  // Bot turn (2–4s)
  useEffect(() => {
    if (
      playMode !== "vs-bot" ||
      currentPlayer !== 2 ||
      winner !== null ||
      isPaused
    ) {
      return;
    }

    const delayMs = 2000 + Math.floor(Math.random() * 2000);
    const timer = window.setTimeout(() => {
      botStepRef.current();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [currentPlayer, isPaused, lockedPiece, movesCount, playMode, winner]);

  const handleCellClick = (r: number, c: number) => {
    if (winner || isPaused) return;
    if (playMode === "vs-bot" && currentPlayer === 2) return;

    const matchingMove = selected
      ? legalMoves.find(
          (m) =>
            m.from.r === selected.r &&
            m.from.c === selected.c &&
            m.to.r === r &&
            m.to.c === c,
        )
      : undefined;

    if (matchingMove) {
      executeMove(matchingMove);
      return;
    }

    if (lockedPiece) return;

    const piece = board[r][c];
    if (piece && piece.player === currentPlayer) {
      const hasMoves = legalMoves.some((m) => m.from.r === r && m.from.c === c);
      if (hasMoves) {
        setSelected({ r, c });
      }
    } else {
      setSelected(null);
    }
  };

  const handleRestart = (nextMode?: PlayMode) => {
    setPlayMode(nextMode ?? playMode);
    setBoard(createInitialBoard());
    setCurrentPlayer(1);
    setSelected(null);
    setLockedPiece(null);
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    setWinner(null);
    savedRef.current = false;
    setSaveStatus("saving");
  };

  const p1Count = board.flat().filter((p) => p?.player === 1).length;
  const p2Count = board.flat().filter((p) => p?.player === 2).length;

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
      {winner ? (
        <MatchResultCard
          title={
            winner === 1
              ? "Coral Wins!"
              : playMode === "vs-bot"
                ? "Bot Wins!"
                : "Slate Wins!"
          }
          subtitle={`Match finished in ${movesCount} moves.`}
          badgeText={winner === 1 ? "You Win" : "Match Complete"}
          badgeTone={winner === 1 ? "secondary" : "amber"}
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Pieces Left"
          extraValue={`${p1Count} vs ${p2Count}`}
          saveStatus={saveStatus}
          onPlayAgain={() => handleRestart()}
        />
      ) : (
        <Card className="mx-auto max-w-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone={currentPlayer === 1 ? "primary" : "neutral"}>
                Coral: {p1Count}
              </Badge>
              <Badge tone={currentPlayer === 2 ? "amber" : "neutral"}>
                {playMode === "vs-bot" ? "Bot" : "Slate"}: {p2Count}
              </Badge>
            </div>
            <span className="text-xs font-semibold text-muted">
              {lockedPiece
                ? "Multi-jump! Continue capturing"
                : currentPlayer === 1
                  ? "Your turn (Coral)"
                  : playMode === "vs-bot"
                    ? "Bot is moving..."
                    : "Slate's turn"}
            </span>
          </div>

          <div className="mx-auto grid max-w-[400px] grid-cols-8 overflow-hidden rounded-2xl border-2 border-line">
            {board.map((row, r) =>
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

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!isDark || isPaused}
                    onClick={() => handleCellClick(r, c)}
                    className={`relative flex aspect-square items-center justify-center transition ${
                      isDark
                        ? isSelected
                          ? "bg-primary/35"
                          : "bg-slate-700/85 hover:bg-slate-700"
                        : "bg-surface-soft/80"
                    }`}
                  >
                    {isDest ? (
                      <span className="h-3.5 w-3.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/30" />
                    ) : null}

                    {piece ? (
                      <span
                        className={`flex h-[74%] w-[74%] items-center justify-center rounded-full border-2 shadow-sm ${
                          piece.player === 1
                            ? "border-rose-300 bg-rose-500 text-white"
                            : "border-slate-400 bg-slate-900 text-amber-300"
                        }`}
                      >
                        {piece.isKing ? (
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : null}
                      </span>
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
