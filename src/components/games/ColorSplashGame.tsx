"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Layers, RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

type CardColor = "red" | "blue" | "green" | "amber";
type CardValue =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "Skip"
  | "Reverse"
  | "+2"
  | "Wild"
  | "Wild+4";

interface SplashCard {
  id: string;
  color: CardColor | "wild";
  value: CardValue;
}

const COLORS: CardColor[] = ["red", "blue", "green", "amber"];

const COLOR_STYLES: Record<CardColor, string> = {
  red: "bg-rose-600 border-rose-700 text-white",
  blue: "bg-blue-600 border-blue-700 text-white",
  green: "bg-emerald-600 border-emerald-700 text-white",
  amber: "bg-amber-500 border-amber-600 text-slate-950",
};

const COLOR_LABELS: Record<CardColor, string> = {
  red: "Red",
  blue: "Blue",
  green: "Green",
  amber: "Amber",
};

function buildDeck(): SplashCard[] {
  const deck: SplashCard[] = [];
  let seq = 0;
  for (const color of COLORS) {
    const values: CardValue[] = [
      "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
      "Skip", "Reverse", "+2",
    ];
    for (const value of values) {
      deck.push({ id: `c-${seq++}`, color, value });
      if (value !== "0") {
        deck.push({ id: `c-${seq++}`, color, value });
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `c-${seq++}`, color: "wild", value: "Wild" });
    deck.push({ id: `c-${seq++}`, color: "wild", value: "Wild+4" });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function isPlayableCard(
  card: SplashCard,
  topCard: SplashCard,
  activeColor: CardColor,
): boolean {
  if (card.color === "wild") return true;
  return card.color === activeColor || card.value === topCard.value;
}

interface GameState {
  hands: SplashCard[][];
  deck: SplashCard[];
  discard: SplashCard[];
  activeColor: CardColor;
  currentTurn: number;
  direction: 1 | -1;
  winnerIndex: number | null;
  lastAction: string;
  pendingWildCard: SplashCard | null;
}

function createInitialState(playerCount: number): GameState {
  const deck = buildDeck();
  const hands: SplashCard[][] = Array.from({ length: playerCount }, () => []);
  for (let c = 0; c < 7; c++) {
    for (let p = 0; p < playerCount; p++) {
      const card = deck.pop();
      if (card) hands[p].push(card);
    }
  }
  let starter = deck.pop()!;
  while (starter.color === "wild") {
    deck.unshift(starter);
    starter = deck.pop()!;
  }
  return {
    hands,
    deck,
    discard: [starter],
    activeColor: starter.color,
    currentTurn: 0,
    direction: 1,
    winnerIndex: null,
    lastAction: "Match started! Your turn.",
    pendingWildCard: null,
  };
}

export function ColorSplashGame({ game }: { game: GameDefinition }) {
  const [playerCount, setPlayerCount] = useState(4);
  const [state, setState] = useState<GameState>(() => createInitialState(4));
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const playerNames = ["You", "RubyBot", "CobaltBot", "EmeraldBot"].slice(
    0,
    playerCount,
  );
  const topCard = state.discard[state.discard.length - 1];
  const finished = state.winnerIndex !== null;

  useEffect(() => {
    if (finished || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, isPaused]);

  const persistResult = useCallback(
    async (won: boolean, moves: number, duration: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "color-splash",
            mode: `${playerCount}p-bots`,
            outcome: won ? "win" : "loss",
            durationSeconds: duration,
            movesCount: moves,
            metadata: { playerCount },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [playerCount],
  );

  useEffect(() => {
    if (state.winnerIndex === null) return;
    const won = state.winnerIndex === 0;
    const id = window.setTimeout(() => {
      void persistResult(won, movesCount, elapsedSeconds);
    }, 0);
    return () => window.clearTimeout(id);
  }, [elapsedSeconds, movesCount, persistResult, state.winnerIndex]);

  const drawFromDeck = (deck: SplashCard[], discard: SplashCard[], count: number) => {
    const workingDeck = [...deck];
    let workingDiscard = [...discard];
    const drawn: SplashCard[] = [];

    for (let i = 0; i < count; i++) {
      if (workingDeck.length === 0 && workingDiscard.length > 1) {
        const top = workingDiscard[workingDiscard.length - 1];
        const recycled = workingDiscard.slice(0, -1);
        for (let k = recycled.length - 1; k > 0; k--) {
          const j = Math.floor(Math.random() * (k + 1));
          [recycled[k], recycled[j]] = [recycled[j], recycled[k]];
        }
        workingDeck.push(...recycled);
        workingDiscard = [top];
      }
      const next = workingDeck.pop();
      if (next) drawn.push(next);
    }

    return { drawn, workingDeck, workingDiscard };
  };

  const applyCardPlay = useCallback(
    (playerIdx: number, card: SplashCard, chosenColor?: CardColor) => {
      setState((prev) => {
        if (prev.winnerIndex !== null) return prev;
        const nextHands = prev.hands.map((h) => [...h]);
        nextHands[playerIdx] = nextHands[playerIdx].filter((c) => c.id !== card.id);
        const nextDiscard = [...prev.discard, card];
        let nextDeck = [...prev.deck];
        let finalDiscard = nextDiscard;
        let nextDir = prev.direction;
        const nextColor =
          card.color === "wild" ? (chosenColor ?? "red") : card.color;

        if (nextHands[playerIdx].length === 0) {
          return {
            ...prev,
            hands: nextHands,
            discard: finalDiscard,
            activeColor: nextColor,
            winnerIndex: playerIdx,
            pendingWildCard: null,
            lastAction: `${playerNames[playerIdx]} emptied their hand!`,
          };
        }

        let step = 1;
        let actionNote = `${playerNames[playerIdx]} played ${
          card.color === "wild" ? `${card.value} (${COLOR_LABELS[nextColor]})` : `${COLOR_LABELS[card.color]} ${card.value}`
        }.`;

        if (card.value === "Reverse") {
          if (playerCount === 2) {
            step = 2;
          } else {
            nextDir = (prev.direction * -1) as 1 | -1;
          }
          actionNote += " Direction reversed!";
        } else if (card.value === "Skip") {
          step = 2;
          actionNote += " Next player skipped!";
        } else if (card.value === "+2" || card.value === "Wild+4") {
          const drawCount = card.value === "+2" ? 2 : 4;
          const victimIdx =
            (playerIdx + nextDir + playerCount) % playerCount;
          const res = drawFromDeck(nextDeck, finalDiscard, drawCount);
          nextDeck = res.workingDeck;
          finalDiscard = res.workingDiscard;
          nextHands[victimIdx].push(...res.drawn);
          step = 2;
          actionNote += ` ${playerNames[victimIdx]} drew ${drawCount} cards!`;
        }

        const nextTurn =
          (playerIdx + nextDir * step + playerCount * 4) % playerCount;

        return {
          ...prev,
          hands: nextHands,
          deck: nextDeck,
          discard: finalDiscard,
          activeColor: nextColor,
          currentTurn: nextTurn,
          direction: nextDir,
          pendingWildCard: null,
          lastAction: actionNote,
        };
      });
      setMovesCount((m) => m + 1);
    },
    [playerCount, playerNames],
  );

  const handleHumanCardClick = (card: SplashCard) => {
    if (finished || isPaused || state.currentTurn !== 0 || state.pendingWildCard) {
      return;
    }
    if (!isPlayableCard(card, topCard, state.activeColor)) return;

    if (card.color === "wild") {
      setState((prev) => ({ ...prev, pendingWildCard: card }));
      return;
    }
    applyCardPlay(0, card);
  };

  const handleDrawCard = useCallback(
    (playerIdx: number) => {
      setState((prev) => {
        if (prev.winnerIndex !== null) return prev;
        const res = drawFromDeck(prev.deck, prev.discard, 1);
        const nextHands = prev.hands.map((h) => [...h]);
        if (res.drawn[0]) {
          nextHands[playerIdx].push(res.drawn[0]);
        }
        const nextTurn =
          (playerIdx + prev.direction + playerCount) % playerCount;
        return {
          ...prev,
          hands: nextHands,
          deck: res.workingDeck,
          discard: res.workingDiscard,
          currentTurn: nextTurn,
          lastAction: `${playerNames[playerIdx]} drew a card.`,
        };
      });
      setMovesCount((m) => m + 1);
    },
    [playerCount, playerNames],
  );

  // Bot turns
  useEffect(() => {
    if (finished || isPaused || state.currentTurn === 0 || state.pendingWildCard) {
      return;
    }

    const botIdx = state.currentTurn;
    const timer = window.setTimeout(() => {
      const hand = state.hands[botIdx] ?? [];
      const playable = hand.filter((c) =>
        isPlayableCard(c, topCard, state.activeColor),
      );
      if (playable.length === 0) {
        handleDrawCard(botIdx);
        return;
      }
      const chosen =
        playable.find((c) => c.color !== "wild") ?? playable[0];
      const colorCounts: Record<CardColor, number> = {
        red: 0,
        blue: 0,
        green: 0,
        amber: 0,
      };
      for (const c of hand) {
        if (c.color !== "wild") colorCounts[c.color] += 1;
      }
      const bestColor = COLORS.reduce((a, b) =>
        colorCounts[a] >= colorCounts[b] ? a : b,
      );
      applyCardPlay(botIdx, chosen, bestColor);
    }, 750);

    return () => window.clearTimeout(timer);
  }, [
    applyCardPlay,
    finished,
    handleDrawCard,
    isPaused,
    state.activeColor,
    state.currentTurn,
    state.hands,
    state.pendingWildCard,
    topCard,
  ]);

  const handleRestart = (nextCount?: number) => {
    const count = nextCount ?? playerCount;
    setPlayerCount(count);
    setState(createInitialState(count));
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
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
      {finished ? (
        <MatchResultCard
          title={
            state.winnerIndex === 0
              ? "Color Splash Winner!"
              : `${playerNames[state.winnerIndex!]} Wins!`
          }
          subtitle={state.lastAction}
          badgeText={state.winnerIndex === 0 ? "#1 Winner" : "Match Complete"}
          badgeTone={state.winnerIndex === 0 ? "secondary" : "amber"}
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Cards Left"
          extraValue={`${state.hands[0].length}`}
          saveStatus={saveStatus}
          onPlayAgain={() => handleRestart()}
        />
      ) : (
        <Card className="space-y-5">
          <div className="grid gap-2 sm:grid-cols-3">
            {state.hands.slice(1).map((hand, idx) => {
              const pIdx = idx + 1;
              const isTurn = state.currentTurn === pIdx;
              return (
                <div
                  key={pIdx}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
                    isTurn
                      ? "border-primary bg-primary/10"
                      : "border-line bg-surface-soft/70"
                  }`}
                >
                  <span className="text-sm font-bold text-ink">
                    {playerNames[pIdx]}
                  </span>
                  <Badge tone={hand.length === 1 ? "amber" : "neutral"}>
                    {hand.length} {hand.length === 1 ? "card" : "cards"}
                  </Badge>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-surface-soft/50 p-5 sm:flex-row sm:gap-8">
            <button
              type="button"
              disabled={state.currentTurn !== 0 || isPaused || Boolean(state.pendingWildCard)}
              onClick={() => handleDrawCard(0)}
              className="flex h-28 w-20 flex-col items-center justify-center rounded-2xl border-2 border-primary/50 bg-primary/15 text-primary transition hover:bg-primary/20 disabled:opacity-50"
            >
              <Layers className="h-6 w-6" aria-hidden="true" />
              <span className="mt-1.5 text-xs font-extrabold">Draw</span>
              <span className="text-[10px] text-muted">{state.deck.length}</span>
            </button>

            <div className="flex flex-col items-center gap-2">
              <div
                className={`flex h-28 w-20 items-center justify-center rounded-2xl border-2 font-display text-lg font-extrabold shadow-sm ${
                  topCard.color === "wild"
                    ? COLOR_STYLES[state.activeColor]
                    : COLOR_STYLES[topCard.color]
                }`}
              >
                {topCard.value}
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="primary">
                  Color: {COLOR_LABELS[state.activeColor]}
                </Badge>
                <Badge tone="neutral">
                  <RotateCw className="h-3 w-3" aria-hidden="true" />
                  {state.direction === 1 ? "CW" : "CCW"}
                </Badge>
              </div>
            </div>
          </div>

          <p className="text-center text-xs font-semibold text-muted">
            {state.lastAction}
          </p>

          {state.pendingWildCard ? (
            <div className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-center">
              <p className="mb-3 text-sm font-bold text-ink">
                Choose the next active color:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => applyCardPlay(0, state.pendingWildCard!, c)}
                    className={`rounded-xl border-2 px-4 py-2 text-xs font-extrabold ${COLOR_STYLES[c]}`}
                  >
                    {COLOR_LABELS[c]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-muted">
                Your Hand ({state.hands[0].length})
              </span>
              <Badge tone={state.currentTurn === 0 ? "secondary" : "neutral"}>
                {state.currentTurn === 0 ? "Your Turn" : "Waiting..."}
              </Badge>
            </div>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {state.hands[0].map((card) => {
                const canPlay =
                  state.currentTurn === 0 &&
                  !isPaused &&
                  !state.pendingWildCard &&
                  isPlayableCard(card, topCard, state.activeColor);

                const cardCls =
                  card.color === "wild"
                    ? "bg-slate-800 border-slate-900 text-white"
                    : COLOR_STYLES[card.color];

                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={!canPlay}
                    onClick={() => handleHumanCardClick(card)}
                    className={`flex h-20 w-14 flex-col items-center justify-center rounded-xl border-2 font-display text-sm font-extrabold transition sm:h-24 sm:w-16 ${cardCls} ${
                      canPlay
                        ? "hover:-translate-y-1 ring-2 ring-primary/60"
                        : "opacity-45"
                    }`}
                  >
                    <span>{card.value}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      )}
    </GameShell>
  );
}
