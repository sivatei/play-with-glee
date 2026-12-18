"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dices, Star } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { STARTER_AVATARS, type AvatarId } from "@/types/auth";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import {
  HOME_COLUMN_COORDS,
  LUDO_COLORS,
  LudoDiceFace,
  LudoPawnSvg,
  MAIN_TRACK_COORDS,
  type LudoColorKey,
} from "./LudoBoardParts";
import { MatchResultCard } from "./MatchResultCard";

const SAFE_TRACK_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const START_COORDS = new Map<string, LudoColorKey>([
  ["6,1", "red"],
  ["1,8", "green"],
  ["8,13", "yellow"],
  ["13,6", "blue"],
]);
const STAR_COORDS = new Set(["2,6", "6,12", "12,8", "8,2"]);

const PLAYER_SLOTS: { colorKey: LudoColorKey; name: string }[] = [
  { colorKey: "red", name: "You" },
  { colorKey: "green", name: "GreenBot" },
  { colorKey: "yellow", name: "YellowBot" },
  { colorKey: "blue", name: "BlueBot" },
];

// Each token stores progress: -1 = in base, 0..50 = main track, 51..55 = home stretch, 56 = finished
function getTrackIndex(playerIdx: number, steps: number): number | null {
  if (steps < 0 || steps > 50) return null;
  return (playerIdx * 13 + steps) % 52;
}

function getBoardCoord(
  playerIdx: number,
  steps: number,
): [number, number] | null {
  if (steps < 0 || steps >= 56) return null;
  if (steps <= 50) {
    const idx = getTrackIndex(playerIdx, steps);
    return idx !== null ? MAIN_TRACK_COORDS[idx] : null;
  }
  const colorKey = PLAYER_SLOTS[playerIdx].colorKey;
  return HOME_COLUMN_COORDS[colorKey][steps - 51] ?? null;
}

function getMovableTokenIndices(tokens: number[], roll: number): number[] {
  const movable: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const pos = tokens[i];
    if (pos === -1) {
      if (roll === 6) movable.push(i);
    } else if (pos < 56 && pos + roll <= 56) {
      movable.push(i);
    }
  }
  return movable;
}

function pickBotAvatars(): AvatarId[] {
  const pool = STARTER_AVATARS.map((a) => a.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export function LudoGame({ game }: { game: GameDefinition }) {
  const { user } = useAuth();
  const [playerCount, setPlayerCount] = useState(4);
  const [botAvatars, setBotAvatars] = useState<AvatarId[]>(() =>
    pickBotAvatars(),
  );
  const [tokens, setTokens] = useState<number[][]>(() =>
    Array.from({ length: 4 }, () => [-1, -1, -1, -1]),
  );
  const [currentTurn, setCurrentTurn] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [lastRoll, setLastRoll] = useState<number>(6);
  const [statusLog, setStatusLog] = useState("Roll the dice to begin!");
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  useEffect(() => {
    if (winner !== null || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, winner]);

  const persistResult = useCallback(
    async (winIdx: number, moves: number, duration: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "ludo",
            mode: `${playerCount}p-bots`,
            outcome: winIdx === 0 ? "win" : "loss",
            durationSeconds: duration,
            movesCount: moves,
            metadata: { playerCount, winner: winIdx },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [playerCount],
  );

  const movableTokens = useMemo(() => {
    if (diceValue === null || winner !== null) return [];
    return getMovableTokenIndices(tokens[currentTurn] ?? [], diceValue);
  }, [currentTurn, diceValue, tokens, winner]);

  const moveToken = useCallback(
    (playerIdx: number, tokenIdx: number, roll: number) => {
      const nextTokens = tokens.map((arr) => [...arr]);
      const currentPos = nextTokens[playerIdx][tokenIdx];
      const nextPos = currentPos === -1 ? 0 : currentPos + roll;
      nextTokens[playerIdx][tokenIdx] = nextPos;

      let capturedOpponent = false;
      const landedTrack = getTrackIndex(playerIdx, nextPos);
      if (landedTrack !== null && !SAFE_TRACK_INDICES.has(landedTrack)) {
        for (let opp = 0; opp < playerCount; opp++) {
          if (opp === playerIdx) continue;
          for (let t = 0; t < 4; t++) {
            const oppTrack = getTrackIndex(opp, nextTokens[opp][t]);
            if (oppTrack === landedTrack) {
              nextTokens[opp][t] = -1;
              capturedOpponent = true;
            }
          }
        }
      }

      const nextMoves = movesCount + 1;
      setTokens(nextTokens);
      setMovesCount(nextMoves);
      setDiceValue(null);

      if (nextTokens[playerIdx].every((pos) => pos === 56)) {
        setWinner(playerIdx);
        setStatusLog(`${PLAYER_SLOTS[playerIdx].name} got all 4 pawns home!`);
        void persistResult(playerIdx, nextMoves, elapsedSeconds);
        return;
      }

      const bonusRoll = roll === 6 || capturedOpponent;
      const nextTurn = bonusRoll ? playerIdx : (playerIdx + 1) % playerCount;
      setCurrentTurn(nextTurn);
      setStatusLog(
        capturedOpponent
          ? `${PLAYER_SLOTS[playerIdx].name} captured a pawn! Bonus roll.`
          : nextPos === 56
            ? `${PLAYER_SLOTS[playerIdx].name} reached Home!`
            : bonusRoll
              ? `${PLAYER_SLOTS[playerIdx].name} rolled 6 — bonus roll!`
              : `${PLAYER_SLOTS[nextTurn].name}'s turn.`,
      );
    },
    [elapsedSeconds, movesCount, persistResult, playerCount, tokens],
  );

  const rollDice = useCallback(() => {
    if (winner !== null || isPaused || diceValue !== null) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setLastRoll(roll);
    const canMove = getMovableTokenIndices(tokens[currentTurn], roll);

    if (canMove.length === 0) {
      const nextTurn = (currentTurn + 1) % playerCount;
      setDiceValue(null);
      setCurrentTurn(nextTurn);
      setStatusLog(
        `${PLAYER_SLOTS[currentTurn].name} rolled ${roll} (no legal move). ${PLAYER_SLOTS[nextTurn].name}'s turn.`,
      );
      return;
    }

    if (currentTurn === 0 && canMove.length === 1) {
      moveToken(0, canMove[0], roll);
      return;
    }

    setDiceValue(roll);
    setStatusLog(
      `${PLAYER_SLOTS[currentTurn].name} rolled ${roll}. Tap a glowing pawn!`,
    );
  }, [currentTurn, diceValue, isPaused, moveToken, playerCount, tokens, winner]);

  const botStepRef = useRef<() => void>(() => {});
  useEffect(() => {
    botStepRef.current = () => {
      if (diceValue !== null) return;
      const roll = Math.floor(Math.random() * 6) + 1;
      setLastRoll(roll);
      const canMove = getMovableTokenIndices(tokens[currentTurn], roll);
      if (canMove.length === 0) {
        const nextTurn = (currentTurn + 1) % playerCount;
        setCurrentTurn(nextTurn);
        setStatusLog(
          `${PLAYER_SLOTS[currentTurn].name} rolled ${roll} (no move). ${PLAYER_SLOTS[nextTurn].name}'s turn.`,
        );
        return;
      }
      let bestToken = canMove[0];
      let bestScore = -1;
      for (const tIdx of canMove) {
        const cur = tokens[currentTurn][tIdx];
        const nxt = cur === -1 ? 0 : cur + roll;
        let score = nxt;
        if (cur === -1) score += 25;
        if (nxt === 56) score += 100;
        const track = getTrackIndex(currentTurn, nxt);
        if (track !== null && !SAFE_TRACK_INDICES.has(track)) {
          for (let opp = 0; opp < playerCount; opp++) {
            if (opp === currentTurn) continue;
            if (tokens[opp].some((p) => getTrackIndex(opp, p) === track)) {
              score += 60;
            }
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestToken = tIdx;
        }
      }
      moveToken(currentTurn, bestToken, roll);
    };
  });

  // Bot turn automation (2–4s)
  useEffect(() => {
    if (winner !== null || isPaused || currentTurn === 0) return;

    const delayMs = 2000 + Math.floor(Math.random() * 2000);
    const timer = window.setTimeout(() => {
      botStepRef.current();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [currentTurn, diceValue, isPaused, movesCount, playerCount, winner]);

  const handleRestart = (nextCount?: number) => {
    const cnt = nextCount ?? playerCount;
    setPlayerCount(cnt);
    setBotAvatars(pickBotAvatars());
    setTokens(Array.from({ length: cnt }, () => [-1, -1, -1, -1]));
    setCurrentTurn(0);
    setDiceValue(null);
    setLastRoll(6);
    setStatusLog("Roll the dice to begin!");
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    setWinner(null);
    savedRef.current = false;
    setSaveStatus("saving");
  };

  // Map board coordinates "r,c" -> active pawns on that cell
  const cellPawns = useMemo(() => {
    const map = new Map<
      string,
      { playerIdx: number; tokenIdx: number; colorKey: LudoColorKey }[]
    >();
    tokens.forEach((pTokens, pIdx) => {
      pTokens.forEach((steps, tIdx) => {
        const coord = getBoardCoord(pIdx, steps);
        if (!coord) return;
        const key = `${coord[0]},${coord[1]}`;
        const list = map.get(key) ?? [];
        list.push({
          playerIdx: pIdx,
          tokenIdx: tIdx,
          colorKey: PLAYER_SLOTS[pIdx].colorKey,
        });
        map.set(key, list);
      });
    });
    return map;
  }, [tokens]);

  const renderYard = (
    pIdx: number,
    colorKey: LudoColorKey,
    gridAreaClass: string,
  ) => {
    const palette = LUDO_COLORS[colorKey];
    const active = pIdx < playerCount;
    const pTokens = active ? tokens[pIdx] : [];
    const baseIndices = active
      ? pTokens
          .map((pos, idx) => (pos === -1 ? idx : -1))
          .filter((idx) => idx !== -1)
      : [];

    return (
      <div
        style={{ backgroundColor: palette.fill }}
        className={`${gridAreaClass} flex items-center justify-center p-2.5 sm:p-3.5 border border-slate-300/60`}
      >
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2 rounded-2xl bg-white p-2 shadow-inner sm:gap-2.5 sm:p-3">
          {[0, 1, 2, 3].map((slot) => {
            const hasPawn = baseIndices.includes(slot);
            const canClick =
              active &&
              pIdx === 0 &&
              currentTurn === 0 &&
              diceValue !== null &&
              movableTokens.includes(slot) &&
              !isPaused;

            return (
              <button
                key={slot}
                type="button"
                disabled={!canClick}
                onClick={() =>
                  diceValue !== null && moveToken(0, slot, diceValue)
                }
                style={{
                  backgroundColor: palette.light,
                  borderColor: canClick ? "#10b981" : palette.fill,
                }}
                className={`flex items-center justify-center rounded-full border-2 transition ${
                  canClick
                    ? "ring-4 ring-emerald-400/50 animate-pulse cursor-pointer"
                    : "cursor-default"
                }`}
              >
                {hasPawn ? (
                  <LudoPawnSvg
                    color={colorKey}
                    className="h-6 w-6 sm:h-8 sm:w-8"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTrackCell = (r: number, c: number) => {
    const key = `${r},${c}`;
    const startColor = START_COORDS.get(key);
    const isStar = STAR_COORDS.has(key);

    let homeColor: LudoColorKey | null = null;
    if (r === 7 && c >= 1 && c <= 5) homeColor = "red";
    if (c === 7 && r >= 1 && r <= 5) homeColor = "green";
    if (r === 7 && c >= 9 && c <= 13) homeColor = "yellow";
    if (c === 7 && r >= 9 && r <= 13) homeColor = "blue";

    const bgColor = startColor
      ? LUDO_COLORS[startColor].fill
      : homeColor
        ? LUDO_COLORS[homeColor].fill
        : "#ffffff";

    const pawnsHere = cellPawns.get(key) ?? [];
    const clickableHuman = pawnsHere.find(
      (p) =>
        p.playerIdx === 0 &&
        currentTurn === 0 &&
        diceValue !== null &&
        movableTokens.includes(p.tokenIdx) &&
        !isPaused,
    );
    const topPawn = clickableHuman ?? pawnsHere[0];

    return (
      <div
        key={key}
        style={{ backgroundColor: bgColor }}
        className="relative flex aspect-square items-center justify-center border border-slate-300/80"
      >
        {startColor && !topPawn ? (
          <span className="h-[62%] w-[62%] rounded-full border-2 border-dashed border-white/85" />
        ) : null}
        {isStar && !topPawn ? (
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500 sm:h-4 sm:w-4" />
        ) : null}

        {topPawn ? (
          <button
            type="button"
            disabled={!clickableHuman}
            onClick={() =>
              clickableHuman &&
              diceValue !== null &&
              moveToken(0, clickableHuman.tokenIdx, diceValue)
            }
            className={`relative flex h-full w-full items-center justify-center ${
              clickableHuman
                ? "rounded-full ring-2 ring-emerald-400 bg-emerald-400/25 animate-pulse"
                : ""
            }`}
          >
            <LudoPawnSvg
              color={topPawn.colorKey}
              className="h-4 w-4 sm:h-6 sm:w-6"
            />
            {pawnsHere.length > 1 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-900 text-[9px] font-extrabold text-white">
                {pawnsHere.length}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <GameShell
      game={game}
      modeLabel={`${playerCount} Players`}
      elapsedSeconds={elapsedSeconds}
      movesCount={movesCount}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onRestart={() => handleRestart()}
      toolbarExtra={
        <div className="flex flex-wrap gap-2">
          {[2, 3, 4].map((cnt) => (
            <Button
              key={cnt}
              type="button"
              size="sm"
              variant={playerCount === cnt ? "primary" : "outline"}
              onClick={() => handleRestart(cnt)}
            >
              {cnt}P
            </Button>
          ))}
        </div>
      }
    >
      {winner !== null ? (
        (() => {
          const scoreFor = (idx: number) =>
            tokens[idx].reduce(
              (sum, p) => sum + (p === 56 ? 100 : p >= 0 ? p + 1 : 0),
              0,
            );
          const myScore = scoreFor(0);
          const myRank =
            winner === 0
              ? 1
              : 1 +
                tokens.filter(
                  (_, idx) =>
                    idx !== 0 && (idx === winner || scoreFor(idx) > myScore),
                ).length;
          const isLast = myRank >= playerCount;

          return (
            <MatchResultCard
              title={
                myRank === 1
                  ? "You Win! #1 Place"
                  : isLast
                    ? "You Lose"
                    : `You Placed #${myRank}!`
              }
              subtitle={statusLog}
              badgeText={
                myRank === 1
                  ? "#1 Place"
                  : isLast
                    ? `#${myRank} · Last Place`
                    : `#${myRank} Place`
              }
              badgeTone={
                myRank === 1 ? "secondary" : isLast ? "amber" : "indigo"
              }
              placement={myRank}
              totalPlayers={playerCount}
              durationSeconds={elapsedSeconds}
              movesCount={movesCount}
              extraLabel="Your Home Pawns"
              extraValue={`${tokens[0].filter((p) => p === 56).length} / 4`}
              saveStatus={saveStatus}
              onPlayAgain={() => handleRestart()}
            />
          );
        })()
      ) : (
        <div className="space-y-4">
          {/* Player Cards Row */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {tokens.map((pTokens, pIdx) => {
              const slot = PLAYER_SLOTS[pIdx];
              const palette = LUDO_COLORS[slot.colorKey];
              const isTurn = currentTurn === pIdx;
              const homeCount = pTokens.filter((p) => p === 56).length;

              return (
                <div
                  key={pIdx}
                  className={`flex items-center justify-between gap-2 rounded-2xl border bg-surface px-3 py-2 transition ${
                    isTurn
                      ? `border-primary ring-2 ${palette.ring}`
                      : "border-line"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <PlayerAvatar
                      avatarId={
                        pIdx === 0
                          ? (user?.avatarId ?? "cat")
                          : (botAvatars[pIdx - 1] ?? "owl")
                      }
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs font-extrabold text-ink">
                        {slot.name}
                      </p>
                      <div className="mt-1 flex gap-1">
                        {[0, 1, 2, 3].map((dot) => (
                          <span
                            key={dot}
                            style={{
                              backgroundColor:
                                dot < homeCount ? palette.fill : undefined,
                              borderColor: palette.fill,
                            }}
                            className={`h-2 w-2 rounded-full border ${
                              dot < homeCount ? "" : "bg-transparent"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  {isTurn ? <Badge tone="primary">Turn</Badge> : null}
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_260px] lg:items-start">
            {/* Classic 15x15 Ludo Board */}
            <Card className="p-2.5 sm:p-4">
              <div className="mx-auto grid aspect-square max-w-[460px] grid-cols-15 grid-rows-15 overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-sm">
                {/* 4 Corner Yards (6x6 each) */}
                {renderYard(0, "red", "col-start-1 col-end-7 row-start-1 row-end-7")}
                {renderYard(1, "green", "col-start-10 col-end-16 row-start-1 row-end-7")}
                {renderYard(3, "blue", "col-start-1 col-end-7 row-start-10 row-end-16")}
                {renderYard(2, "yellow", "col-start-10 col-end-16 row-start-10 row-end-16")}

                {/* Center 3x3 Finish Triangles */}
                <div className="col-start-7 col-end-10 row-start-7 row-end-10 relative border border-slate-300">
                  <svg viewBox="0 0 90 90" className="h-full w-full" aria-hidden="true">
                    <polygon points="0,0 45,45 0,90" fill="#ef4444" />
                    <polygon points="0,0 90,0 45,45" fill="#22c55e" />
                    <polygon points="90,0 90,90 45,45" fill="#f59e0b" />
                    <polygon points="0,90 90,90 45,45" fill="#3b82f6" />
                  </svg>
                </div>

                {/* Track & Home Column Cells */}
                {Array.from({ length: 15 }).map((_, r) =>
                  Array.from({ length: 15 }).map((__, c) => {
                    const inTopLeft = r < 6 && c < 6;
                    const inTopRight = r < 6 && c > 8;
                    const inBottomLeft = r > 8 && c < 6;
                    const inBottomRight = r > 8 && c > 8;
                    const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
                    if (
                      inTopLeft ||
                      inTopRight ||
                      inBottomLeft ||
                      inBottomRight ||
                      inCenter
                    ) {
                      return null;
                    }
                    return (
                      <div
                        key={`${r}-${c}`}
                        style={{ gridRowStart: r + 1, gridColumnStart: c + 1 }}
                      >
                        {renderTrackCell(r, c)}
                      </div>
                    );
                  }),
                )}
              </div>
            </Card>

            {/* Dice Tray & Turn Controls */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone={currentTurn === 0 ? "secondary" : "primary"}>
                  {PLAYER_SLOTS[currentTurn].name}&apos;s Turn
                </Badge>
                {diceValue === 6 ? (
                  <Badge tone="amber">6 · +1 Roll</Badge>
                ) : null}
              </div>

              <div className="flex items-center justify-center gap-4 rounded-2xl border border-line bg-surface-soft/70 p-4">
                <LudoDiceFace value={diceValue ?? lastRoll} />
                <Button
                  type="button"
                  variant="primary"
                  disabled={currentTurn !== 0 || diceValue !== null || isPaused}
                  onClick={rollDice}
                >
                  <Dices className="h-4 w-4" aria-hidden="true" />
                  {diceValue !== null ? `Rolled ${diceValue}` : "Roll Dice"}
                </Button>
              </div>

              <p className="text-xs font-semibold leading-relaxed text-muted">
                {statusLog}
              </p>
            </Card>
          </div>
        </div>
      )}
    </GameShell>
  );
}
