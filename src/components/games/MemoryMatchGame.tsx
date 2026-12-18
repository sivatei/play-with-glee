"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Anchor,
  Apple,
  Crown,
  Flame,
  Gem,
  Moon,
  Rocket,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

type PlayMode = "solo" | "vs-bot" | "local-2p";

interface MemoryCardItem {
  id: number;
  pairKey: string;
  label: string;
  colorClass: string;
  matchedBy: 1 | 2 | null;
}

const CARD_PAIRS = [
  { key: "crown", label: "Crown", colorClass: "text-amber-500", Icon: Crown },
  { key: "gem", label: "Gem", colorClass: "text-sky-500", Icon: Gem },
  { key: "flame", label: "Flame", colorClass: "text-rose-500", Icon: Flame },
  { key: "rocket", label: "Rocket", colorClass: "text-indigo-500", Icon: Rocket },
  { key: "moon", label: "Moon", colorClass: "text-violet-500", Icon: Moon },
  { key: "apple", label: "Apple", colorClass: "text-emerald-500", Icon: Apple },
  { key: "anchor", label: "Anchor", colorClass: "text-cyan-600", Icon: Anchor },
  { key: "sparkles", label: "Spark", colorClass: "text-fuchsia-500", Icon: Sparkles },
];

function createShuffledDeck(): MemoryCardItem[] {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    id: idx,
    pairKey: item.key,
    label: item.label,
    colorClass: item.colorClass,
    matchedBy: null,
  }));

  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatchGame({ game }: { game: GameDefinition }) {
  const [playMode, setPlayMode] = useState<PlayMode>("solo");
  const [cards, setCards] = useState<MemoryCardItem[]>(() =>
    createShuffledDeck(),
  );
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );

  const botMemoryRef = useRef<Map<string, number[]>>(new Map());
  const savedRef = useRef(false);

  const p1Pairs = cards.filter((c) => c.matchedBy === 1).length / 2;
  const p2Pairs = cards.filter((c) => c.matchedBy === 2).length / 2;
  const finished = cards.every((c) => c.matchedBy !== null);

  useEffect(() => {
    if (finished || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, isPaused]);

  const persistResult = useCallback(
    async (
      outcome: "win" | "loss" | "draw" | "completed",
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
            gameSlug: "memory-match",
            mode: playMode,
            outcome,
            durationSeconds: duration,
            movesCount: moves,
            metadata: { p1Pairs, p2Pairs },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [p1Pairs, p2Pairs, playMode],
  );

  useEffect(() => {
    if (!finished) return;
    const outcome: "win" | "loss" | "draw" | "completed" =
      playMode === "solo"
        ? "completed"
        : p1Pairs > p2Pairs
          ? "win"
          : p2Pairs > p1Pairs
            ? "loss"
            : "draw";
    const id = window.setTimeout(() => {
      void persistResult(outcome, movesCount, elapsedSeconds);
    }, 0);
    return () => window.clearTimeout(id);
  }, [
    elapsedSeconds,
    finished,
    movesCount,
    p1Pairs,
    p2Pairs,
    persistResult,
    playMode,
  ]);

  const handleRestart = useCallback(
    (nextMode?: PlayMode) => {
      setPlayMode(nextMode ?? playMode);
      setCards(createShuffledDeck());
      setFlippedIndices([]);
      setCurrentPlayer(1);
      setMovesCount(0);
      setElapsedSeconds(0);
      setIsPaused(false);
      setIsLocked(false);
      botMemoryRef.current = new Map();
      savedRef.current = false;
      setSaveStatus("saving");
    },
    [playMode],
  );

  const rememberCard = (index: number, pairKey: string) => {
    const existing = botMemoryRef.current.get(pairKey) ?? [];
    if (!existing.includes(index)) {
      botMemoryRef.current.set(pairKey, [...existing, index]);
    }
  };

  const resolveFlip = useCallback(
    (firstIdx: number, secondIdx: number, activePlayer: 1 | 2) => {
      const first = cards[firstIdx];
      const second = cards[secondIdx];
      setIsLocked(true);

      if (first.pairKey === second.pairKey) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((card, idx) =>
              idx === firstIdx || idx === secondIdx
                ? { ...card, matchedBy: activePlayer }
                : card,
            ),
          );
          setFlippedIndices([]);
          setIsLocked(false);
        }, 420);
      } else {
        window.setTimeout(() => {
          setFlippedIndices([]);
          setIsLocked(false);
          if (playMode !== "solo") {
            setCurrentPlayer(activePlayer === 1 ? 2 : 1);
          }
        }, 720);
      }
    },
    [cards, playMode],
  );

  const handleCardClick = useCallback(
    (index: number) => {
      if (finished || isPaused || isLocked) return;
      if (playMode === "vs-bot" && currentPlayer === 2) return;
      if (cards[index].matchedBy !== null) return;
      if (flippedIndices.includes(index)) return;

      rememberCard(index, cards[index].pairKey);
      const nextFlipped = [...flippedIndices, index];
      setFlippedIndices(nextFlipped);

      if (nextFlipped.length === 2) {
        setMovesCount((prev) => prev + 1);
        resolveFlip(nextFlipped[0], nextFlipped[1], currentPlayer);
      }
    },
    [
      cards,
      currentPlayer,
      finished,
      flippedIndices,
      isLocked,
      isPaused,
      playMode,
      resolveFlip,
    ],
  );

  // Bot turn for vs-bot mode
  useEffect(() => {
    if (
      playMode !== "vs-bot" ||
      currentPlayer !== 2 ||
      finished ||
      isPaused ||
      isLocked ||
      flippedIndices.length > 0
    ) {
      return;
    }

    const delayMs = 2000 + Math.floor(Math.random() * 3500);
    const timer = window.setTimeout(() => {
      const available = cards
        .map((c, idx) => ({ c, idx }))
        .filter((x) => x.c.matchedBy === null);
      if (available.length < 2) return;

      let pickA: number | null = null;
      let pickB: number | null = null;

      for (const [, indices] of botMemoryRef.current.entries()) {
        const open = indices.filter((idx) => cards[idx]?.matchedBy === null);
        if (open.length >= 2) {
          pickA = open[0];
          pickB = open[1];
          break;
        }
      }

      if (pickA === null || pickB === null) {
        const randA = available[Math.floor(Math.random() * available.length)].idx;
        rememberCard(randA, cards[randA].pairKey);
        const knownPair = (botMemoryRef.current.get(cards[randA].pairKey) ?? [])
          .filter((idx) => idx !== randA && cards[idx]?.matchedBy === null);
        if (knownPair.length > 0) {
          pickA = randA;
          pickB = knownPair[0];
        } else {
          const rest = available.filter((x) => x.idx !== randA);
          pickA = randA;
          pickB = rest[Math.floor(Math.random() * rest.length)].idx;
          rememberCard(pickB, cards[pickB].pairKey);
        }
      }

      setFlippedIndices([pickA, pickB]);
      setMovesCount((prev) => prev + 1);
      resolveFlip(pickA, pickB, 2);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    cards,
    currentPlayer,
    finished,
    flippedIndices.length,
    isLocked,
    isPaused,
    playMode,
    resolveFlip,
  ]);

  const resultTitle =
    playMode === "solo"
      ? "All Pairs Matched!"
      : p1Pairs > p2Pairs
        ? "You Win!"
        : p2Pairs > p1Pairs
          ? playMode === "vs-bot"
            ? "Bot Wins!"
            : "Player 2 Wins!"
          : "Tie Match!";

  return (
    <GameShell
      game={game}
      modeLabel={
        playMode === "solo"
          ? "Solo"
          : playMode === "vs-bot"
            ? "1v1 vs Bot"
            : "2P Pass & Play"
      }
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
            variant={playMode === "solo" ? "primary" : "outline"}
            onClick={() => handleRestart("solo")}
          >
            Solo
          </Button>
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
          subtitle={
            playMode === "solo"
              ? `Cleared all ${CARD_PAIRS.length} pairs in ${movesCount} turns.`
              : `Final Score — You: ${p1Pairs} pairs · ${playMode === "vs-bot" ? "Bot" : "P2"}: ${p2Pairs} pairs`
          }
          badgeText={
            playMode === "solo"
              ? "Completed"
              : p1Pairs > p2Pairs
                ? "You Win"
                : p2Pairs > p1Pairs
                  ? "Defeat"
                  : "Draw"
          }
          badgeTone={p1Pairs >= p2Pairs ? "secondary" : "amber"}
          durationSeconds={elapsedSeconds}
          movesCount={movesCount}
          extraLabel="Pairs Found"
          extraValue={`${p1Pairs} / ${CARD_PAIRS.length}`}
          saveStatus={saveStatus}
          onPlayAgain={() => handleRestart()}
        />
      ) : (
        <Card className="mx-auto max-w-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {playMode === "solo" ? (
              <Badge tone="secondary">
                Pairs: {p1Pairs} / {CARD_PAIRS.length}
              </Badge>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={currentPlayer === 1 ? "primary" : "neutral"}>
                  You: {p1Pairs}
                </Badge>
                <Badge tone={currentPlayer === 2 ? "amber" : "neutral"}>
                  {playMode === "vs-bot" ? "Bot" : "Player 2"}: {p2Pairs}
                </Badge>
              </div>
            )}
            <span className="text-xs font-semibold text-muted">
              {playMode === "solo"
                ? "Tap any two cards to match"
                : currentPlayer === 1
                  ? "Your turn"
                  : playMode === "vs-bot"
                    ? "Bot is thinking..."
                    : "Player 2's turn"}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            {cards.map((card, index) => {
              const isRevealed =
                card.matchedBy !== null || flippedIndices.includes(index);
              const pairDef = CARD_PAIRS.find((p) => p.key === card.pairKey)!;
              const Icon = pairDef.Icon;

              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isPaused || card.matchedBy !== null}
                  onClick={() => handleCardClick(index)}
                  aria-label={isRevealed ? card.label : "Hidden card"}
                  className={`flex aspect-square flex-col items-center justify-center rounded-2xl border-2 transition-all active:scale-95 ${
                    card.matchedBy !== null
                      ? "border-secondary/60 bg-secondary/10"
                      : isRevealed
                        ? "border-primary bg-surface shadow-sm"
                        : "border-line bg-surface-soft hover:border-primary/50"
                  }`}
                >
                  {isRevealed ? (
                    <>
                      <Icon
                        className={`h-7 w-7 sm:h-8 sm:w-8 ${card.colorClass}`}
                        aria-hidden="true"
                      />
                      <span className="mt-1 text-[10px] font-bold text-muted">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <span className="font-display text-lg font-extrabold text-primary/45">
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      )}
    </GameShell>
  );
}
