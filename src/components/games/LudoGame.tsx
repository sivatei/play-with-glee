"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dices, Shield } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { STARTER_AVATARS, type AvatarId } from "@/types/auth";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

const SAFE_TRACK_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const PLAYER_COLORS = [
  { name: "You (Red)", badge: "bg-rose-500 text-white", ring: "ring-rose-400", dot: "bg-rose-500" },
  { name: "BlueBot", badge: "bg-blue-500 text-white", ring: "ring-blue-400", dot: "bg-blue-500" },
  { name: "GreenBot", badge: "bg-emerald-500 text-white", ring: "ring-emerald-400", dot: "bg-emerald-500" },
  { name: "AmberBot", badge: "bg-amber-500 text-slate-950", ring: "ring-amber-400", dot: "bg-amber-500" },
];

// Each token stores progress: -1 = in base, 0..50 = main track, 51..55 = home stretch, 56 = finished
function getTrackIndex(playerIdx: number, steps: number): number | null {
  if (steps < 0 || steps > 50) return null;
  return (playerIdx * 13 + steps) % 52;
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
      setSaveStatus("saving");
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
        setStatusLog(`${PLAYER_COLORS[playerIdx].name} got all 4 tokens home!`);
        void persistResult(playerIdx, nextMoves, elapsedSeconds);
        return;
      }

      const bonusRoll = roll === 6 || capturedOpponent;
      const nextTurn = bonusRoll ? playerIdx : (playerIdx + 1) % playerCount;
      setCurrentTurn(nextTurn);
      setStatusLog(
        capturedOpponent
          ? `${PLAYER_COLORS[playerIdx].name} captured a token! Bonus roll.`
          : nextPos === 56
            ? `${PLAYER_COLORS[playerIdx].name} reached Home!`
            : bonusRoll
              ? `${PLAYER_COLORS[playerIdx].name} rolled 6 — bonus roll!`
              : `${PLAYER_COLORS[nextTurn].name}'s turn.`,
      );
    },
    [elapsedSeconds, movesCount, persistResult, playerCount, tokens],
  );

  const rollDice = useCallback(() => {
    if (winner !== null || isPaused || diceValue !== null) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    const canMove = getMovableTokenIndices(tokens[currentTurn], roll);

    if (canMove.length === 0) {
      const nextTurn = (currentTurn + 1) % playerCount;
      setDiceValue(null);
      setCurrentTurn(nextTurn);
      setStatusLog(
        `${PLAYER_COLORS[currentTurn].name} rolled ${roll} (no legal move). ${PLAYER_COLORS[nextTurn].name}'s turn.`,
      );
      return;
    }

    if (currentTurn === 0 && canMove.length === 1) {
      moveToken(0, canMove[0], roll);
      return;
    }

    setDiceValue(roll);
    setStatusLog(
      `${PLAYER_COLORS[currentTurn].name} rolled ${roll}. Choose a highlighted token!`,
    );
  }, [currentTurn, diceValue, isPaused, moveToken, playerCount, tokens, winner]);

  const botStepRef = useRef<() => void>(() => {});
  useEffect(() => {
    botStepRef.current = () => {
      if (diceValue !== null) return;
      const roll = Math.floor(Math.random() * 6) + 1;
      const canMove = getMovableTokenIndices(tokens[currentTurn], roll);
      if (canMove.length === 0) {
        const nextTurn = (currentTurn + 1) % playerCount;
        setCurrentTurn(nextTurn);
        setStatusLog(
          `${PLAYER_COLORS[currentTurn].name} rolled ${roll} (no move). ${PLAYER_COLORS[nextTurn].name}'s turn.`,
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
    setStatusLog("Roll the dice to begin!");
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    setWinner(null);
    savedRef.current = false;
    setSaveStatus("saving");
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
              extraLabel="Your Home Tokens"
              extraValue={`${tokens[0].filter((p) => p === 56).length} / 4`}
              saveStatus={saveStatus}
              onPlayAgain={() => handleRestart()}
            />
          );
        })()
      ) : (
        <div className="space-y-4">
          <Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="space-y-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <Badge tone={currentTurn === 0 ? "secondary" : "primary"}>
                  {PLAYER_COLORS[currentTurn].name}&apos;s Turn
                </Badge>
                {diceValue !== null ? (
                  <Badge tone="amber">Rolled: {diceValue}</Badge>
                ) : null}
              </div>
              <p className="text-sm font-semibold text-muted">{statusLog}</p>
            </div>

            <Button
              type="button"
              variant="primary"
              disabled={currentTurn !== 0 || diceValue !== null || isPaused}
              onClick={rollDice}
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              {diceValue !== null ? `Rolled ${diceValue}` : "Roll Dice"}
            </Button>
          </Card>

          {/* Player token lanes */}
          <div className="grid gap-3 sm:grid-cols-2">
            {tokens.map((playerTokens, pIdx) => {
              const color = PLAYER_COLORS[pIdx];
              const isTurn = currentTurn === pIdx;
              const homeCount = playerTokens.filter((p) => p === 56).length;

              return (
                <Card
                  key={pIdx}
                  className={`space-y-3 ${
                    isTurn ? "border-primary/50 bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PlayerAvatar
                        avatarId={
                          pIdx === 0
                            ? (user?.avatarId ?? "cat")
                            : (botAvatars[pIdx - 1] ?? "owl")
                        }
                        size="xs"
                      />
                      <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
                      <span className="font-display text-sm font-bold text-ink">
                        {color.name}
                      </span>
                    </div>
                    <Badge tone={homeCount === 4 ? "secondary" : "neutral"}>
                      Home: {homeCount}/4
                    </Badge>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {playerTokens.map((pos, tIdx) => {
                      const canClick =
                        pIdx === 0 &&
                        currentTurn === 0 &&
                        diceValue !== null &&
                        movableTokens.includes(tIdx) &&
                        !isPaused;
                      const trackIdx = getTrackIndex(pIdx, pos);
                      const isSafe =
                        trackIdx !== null && SAFE_TRACK_INDICES.has(trackIdx);

                      const label =
                        pos === -1
                          ? "Base"
                          : pos === 56
                            ? "Home"
                            : pos >= 51
                              ? `H+${pos - 50}`
                              : `#${pos}`;

                      return (
                        <button
                          key={tIdx}
                          type="button"
                          disabled={!canClick}
                          onClick={() =>
                            diceValue !== null && moveToken(0, tIdx, diceValue)
                          }
                          className={`flex flex-col items-center justify-center rounded-xl border p-2 text-xs font-bold transition ${
                            canClick
                              ? `border-primary bg-primary/15 text-ink ring-2 ${color.ring}`
                              : pos === 56
                                ? "border-secondary/50 bg-secondary/10 text-secondary"
                                : "border-line bg-surface-soft/70 text-muted"
                          }`}
                        >
                          <span
                            className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${color.badge}`}
                          >
                            {tIdx + 1}
                          </span>
                          <span className="flex items-center gap-0.5 text-[11px]">
                            {label}
                            {isSafe ? (
                              <Shield className="h-2.5 w-2.5 text-emerald-500" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </GameShell>
  );
}
