"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Layers, RotateCw, Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { STARTER_AVATARS, type AvatarId } from "@/types/auth";
import type { GameDefinition } from "@/types/games";
import {
  ColorSplashCardBack,
  ColorSplashCardFace,
  type SplashCardColor,
  type SplashCardItem,
  type SplashCardValue,
} from "./ColorSplashCard";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";

const COLORS: SplashCardColor[] = ["red", "blue", "green", "amber"];

const COLOR_LABELS: Record<SplashCardColor, string> = {
  red: "Red",
  blue: "Blue",
  green: "Green",
  amber: "Yellow",
};

const COLOR_DOT: Record<SplashCardColor, string> = {
  red: "bg-rose-500",
  blue: "bg-blue-500",
  green: "bg-emerald-500",
  amber: "bg-amber-400",
};

const COLOR_BTN: Record<SplashCardColor, string> = {
  red: "bg-rose-500 hover:bg-rose-600 text-white border-rose-300",
  blue: "bg-blue-500 hover:bg-blue-600 text-white border-blue-300",
  green: "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-300",
  amber: "bg-amber-400 hover:bg-amber-500 text-slate-950 border-amber-200",
};

const BOT_PROFILES = [
  { name: "You", initial: "Y", badgeBg: "bg-amber-500 text-slate-950" },
  { name: "RubyBot", initial: "R", badgeBg: "bg-rose-500 text-white" },
  { name: "CobaltBot", initial: "C", badgeBg: "bg-blue-500 text-white" },
  { name: "EmeraldBot", initial: "E", badgeBg: "bg-emerald-500 text-white" },
];

function pickRandomBotAvatars(): AvatarId[] {
  const pool = STARTER_AVATARS.map((a) => a.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function buildDeck(): SplashCardItem[] {
  const deck: SplashCardItem[] = [];
  let seq = 0;
  for (const color of COLORS) {
    const values: SplashCardValue[] = [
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
  card: SplashCardItem,
  topCard: SplashCardItem,
  activeColor: SplashCardColor,
): boolean {
  if (card.color === "wild") return true;
  return card.color === activeColor || card.value === topCard.value;
}

interface GameState {
  hands: SplashCardItem[][];
  deck: SplashCardItem[];
  discard: SplashCardItem[];
  activeColor: SplashCardColor;
  currentTurn: number;
  direction: 1 | -1;
  winnerIndex: number | null;
  lastAction: string;
  pendingWildCard: SplashCardItem | null;
  splashCalled: boolean;
  drawnThisTurn: boolean;
}

function createInitialState(playerCount: number): GameState {
  const deck = buildDeck();
  const hands: SplashCardItem[][] = Array.from({ length: playerCount }, () => []);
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
    activeColor: starter.color as SplashCardColor,
    currentTurn: 0,
    direction: 1,
    winnerIndex: null,
    lastAction: "Match started! Your turn.",
    pendingWildCard: null,
    splashCalled: false,
    drawnThisTurn: false,
  };
}

function OpponentSeat({
  profile,
  avatarId,
  cardCount,
  isTurn,
}: {
  profile: (typeof BOT_PROFILES)[number];
  avatarId: AvatarId;
  cardCount: number;
  isTurn: boolean;
}) {
  const shownBacks = Math.min(cardCount, 7);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-sm transition ${
          isTurn
            ? "border-amber-400 bg-white/15 shadow-lg shadow-amber-500/15"
            : "border-white/15 bg-white/8"
        }`}
      >
        <PlayerAvatar avatarId={avatarId} size="xs" />
        <span className="text-xs font-bold text-white">{profile.name}</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
          {cardCount} {cardCount === 1 ? "CARD" : "CARDS"}
        </span>
      </div>

      <div className="flex items-center justify-center pl-3">
        {Array.from({ length: shownBacks }).map((_, i) => (
          <div
            key={i}
            style={{
              transform: `rotate(${(i - (shownBacks - 1) / 2) * 4}deg)`,
            }}
            className="-ml-3.5 transition-transform"
          >
            <ColorSplashCardBack compact className="h-11 w-8 rounded-md border" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ColorSplashGame({ game }: { game: GameDefinition }) {
  const { user } = useAuth();
  const [playerCount, setPlayerCount] = useState(4);
  const [botAvatars, setBotAvatars] = useState<AvatarId[]>(() =>
    pickRandomBotAvatars(),
  );
  const [state, setState] = useState<GameState>(() => createInitialState(4));
  const [movesCount, setMovesCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );
  const savedRef = useRef(false);

  const playerNames = BOT_PROFILES.slice(0, playerCount).map((p) => p.name);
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

  const drawFromDeck = (
    deck: SplashCardItem[],
    discard: SplashCardItem[],
    count: number,
  ) => {
    const workingDeck = [...deck];
    let workingDiscard = [...discard];
    const drawn: SplashCardItem[] = [];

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
    (playerIdx: number, card: SplashCardItem, chosenColor?: SplashCardColor) => {
      setState((prev) => {
        if (prev.winnerIndex !== null) return prev;
        const nextHands = prev.hands.map((h) => [...h]);
        nextHands[playerIdx] = nextHands[playerIdx].filter(
          (c) => c.id !== card.id,
        );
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
          card.color === "wild"
            ? `${card.value} (${COLOR_LABELS[nextColor]})`
            : `${COLOR_LABELS[card.color]} ${card.value}`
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
          drawnThisTurn: false,
          splashCalled:
            playerIdx === 0 && nextHands[0].length > 2
              ? false
              : prev.splashCalled,
          lastAction: actionNote,
        };
      });
      setMovesCount((m) => m + 1);
    },
    [playerCount, playerNames],
  );

  const handleHumanCardClick = (card: SplashCardItem) => {
    if (
      finished ||
      isPaused ||
      state.currentTurn !== 0 ||
      state.pendingWildCard
    ) {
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
        if (prev.winnerIndex !== null || prev.drawnThisTurn) return prev;
        const res = drawFromDeck(prev.deck, prev.discard, 1);
        const nextHands = prev.hands.map((h) => [...h]);
        const drawnCard = res.drawn[0];
        if (drawnCard) {
          nextHands[playerIdx].push(drawnCard);
        }
        const prevTopCard = prev.discard[prev.discard.length - 1];
        const canPlayDrawn =
          drawnCard !== undefined &&
          isPlayableCard(drawnCard, prevTopCard, prev.activeColor);

        if (canPlayDrawn) {
          return {
            ...prev,
            hands: nextHands,
            deck: res.workingDeck,
            discard: res.workingDiscard,
            currentTurn: playerIdx,
            drawnThisTurn: true,
            splashCalled: playerIdx === 0 ? false : prev.splashCalled,
            lastAction:
              playerIdx === 0
                ? "You drew a playable card! Play it or Pass Turn."
                : `${playerNames[playerIdx]} drew a playable card!`,
          };
        }

        const nextTurn =
          (playerIdx + prev.direction + playerCount) % playerCount;
        return {
          ...prev,
          hands: nextHands,
          deck: res.workingDeck,
          discard: res.workingDiscard,
          currentTurn: nextTurn,
          drawnThisTurn: false,
          splashCalled: playerIdx === 0 ? false : prev.splashCalled,
          lastAction: `${playerNames[playerIdx]} drew a card.`,
        };
      });
      setMovesCount((m) => m + 1);
    },
    [playerCount, playerNames],
  );

  const handlePassTurn = useCallback(() => {
    setState((prev) => {
      if (prev.winnerIndex !== null || prev.currentTurn !== 0 || !prev.drawnThisTurn) {
        return prev;
      }
      const nextTurn = (0 + prev.direction + playerCount) % playerCount;
      return {
        ...prev,
        currentTurn: nextTurn,
        drawnThisTurn: false,
        lastAction: "You kept the card and passed your turn.",
      };
    });
  }, [playerCount]);

  const botStepRef = useRef<() => void>(() => {});
  useEffect(() => {
    botStepRef.current = () => {
      const botIdx = state.currentTurn;
      const hand = state.hands[botIdx] ?? [];
      const playable = hand.filter((c) =>
        isPlayableCard(c, topCard, state.activeColor),
      );
      if (playable.length === 0) {
        handleDrawCard(botIdx);
        return;
      }
      const chosen = playable.find((c) => c.color !== "wild") ?? playable[0];
      const colorCounts: Record<SplashCardColor, number> = {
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
    };
  });

  // Bot turns (2–4s)
  useEffect(() => {
    if (
      finished ||
      isPaused ||
      state.currentTurn === 0 ||
      state.pendingWildCard
    ) {
      return;
    }

    const delayMs = 2000 + Math.floor(Math.random() * 2000);
    const timer = window.setTimeout(() => {
      botStepRef.current();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    finished,
    isPaused,
    state.currentTurn,
    state.hands.length,
    state.discard.length,
    state.pendingWildCard,
  ]);

  const handleRestart = (nextCount?: number) => {
    const count = nextCount ?? playerCount;
    setPlayerCount(count);
    setBotAvatars(pickRandomBotAvatars());
    setState(createInitialState(count));
    setMovesCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    savedRef.current = false;
    setSaveStatus("saving");
  };

  const myHand = state.hands[0] ?? [];
  const playableCount = myHand.filter((c) =>
    isPlayableCard(c, topCard, state.activeColor),
  ).length;

  // Clockwise table order: You (0) -> Left (1) -> Top (2) -> Right (3)
  const leftOpponentIdx = playerCount >= 3 ? 1 : null;
  const topOpponentIdx = playerCount === 2 ? 1 : playerCount === 4 ? 2 : null;
  const rightOpponentIdx = playerCount === 3 ? 2 : playerCount === 4 ? 3 : null;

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
        (() => {
          const myCards = myHand.length;
          const myRank =
            state.winnerIndex === 0
              ? 1
              : 1 +
                state.hands.filter(
                  (h, idx) =>
                    idx !== 0 &&
                    (idx === state.winnerIndex || h.length < myCards),
                ).length;
          const isLast = myRank >= playerCount;
          const resultTitle =
            myRank === 1
              ? "You Win! #1 Place"
              : isLast
                ? "You Lose"
                : `You Placed #${myRank}!`;
          const resultBadge =
            myRank === 1
              ? "#1 Place"
              : isLast
                ? `#${myRank} · Last Place`
                : `#${myRank} Place`;
          const resultTone =
            myRank === 1 ? "secondary" : isLast ? "amber" : "indigo";

          return (
            <MatchResultCard
              title={resultTitle}
              subtitle={state.lastAction}
              badgeText={resultBadge}
              badgeTone={resultTone}
              placement={myRank}
              totalPlayers={playerCount}
              durationSeconds={elapsedSeconds}
              movesCount={movesCount}
              extraLabel="Cards Left"
              extraValue={`${myCards}`}
              saveStatus={saveStatus}
              onPlayAgain={() => handleRestart()}
            />
          );
        })()
      ) : (
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-b from-[#13183b] via-[#101432] to-[#0a0d23] p-4 text-white shadow-xl sm:p-6">
          {/* Top Opponent (2P or 4P) */}
          {topOpponentIdx !== null ? (
            <div className="mb-4 flex justify-center">
              <OpponentSeat
                profile={BOT_PROFILES[topOpponentIdx]}
                avatarId={botAvatars[topOpponentIdx - 1] ?? "owl"}
                cardCount={state.hands[topOpponentIdx]?.length ?? 0}
                isTurn={state.currentTurn === topOpponentIdx}
              />
            </div>
          ) : null}

          {/* Middle Row: Left Opponent + Center Table + Right Opponent */}
          <div className="grid items-center gap-5 md:grid-cols-[1fr_auto_1fr]">
            <div className="flex justify-center md:justify-start">
              {leftOpponentIdx !== null ? (
                <OpponentSeat
                  profile={BOT_PROFILES[leftOpponentIdx]}
                  avatarId={botAvatars[leftOpponentIdx - 1] ?? "puppy"}
                  cardCount={state.hands[leftOpponentIdx]?.length ?? 0}
                  isTurn={state.currentTurn === leftOpponentIdx}
                />
              ) : (
                <div className="hidden md:block" />
              )}
            </div>

            {/* Center Piles */}
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-5 sm:gap-7">
                {/* Draw Pile */}
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    disabled={
                      state.currentTurn !== 0 ||
                      state.drawnThisTurn ||
                      isPaused ||
                      Boolean(state.pendingWildCard)
                    }
                    onClick={() => handleDrawCard(0)}
                    className={`group relative rounded-xl transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-55 ${
                      state.currentTurn === 0 &&
                      !state.drawnThisTurn &&
                      !state.pendingWildCard
                        ? playableCount === 0
                          ? "ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.6)] animate-pulse"
                          : "ring-2 ring-sky-400/70 shadow-[0_0_18px_rgba(56,189,248,0.35)]"
                        : ""
                    }`}
                    aria-label="Draw card"
                  >
                    <div className="absolute left-1 top-1 h-28 w-20 rounded-xl bg-white/20" />
                    <ColorSplashCardBack className="relative h-28 w-20" />
                    <span className="absolute inset-x-0 bottom-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-white/90">
                      Draw
                    </span>
                  </button>
                  <span className="text-[11px] font-semibold text-slate-300">
                    {state.deck.length} cards left
                  </span>
                </div>

                {/* Discard Pile */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="relative">
                    <div className="absolute -left-2 top-1 h-28 w-20 -rotate-6 rounded-xl border border-white/30 bg-white/10" />
                    <ColorSplashCardFace
                      card={topCard}
                      activeColor={state.activeColor}
                      className="relative h-28 w-20 rotate-2"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-300">
                    Discard
                  </span>
                </div>
              </div>

              {/* Active Color + Direction + Status */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${COLOR_DOT[state.activeColor]}`}
                  />
                  Color: {COLOR_LABELS[state.activeColor]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-slate-200">
                  <RotateCw
                    className={`h-3.5 w-3.5 ${
                      state.direction === -1 ? "-scale-x-100" : ""
                    }`}
                    aria-hidden="true"
                  />
                  {state.direction === 1 ? "Clockwise" : "Counter-CW"}
                </span>
              </div>

              <p className="rounded-full border border-white/10 bg-white/5 px-4 py-1 text-center text-xs font-semibold text-amber-200">
                {state.lastAction}
              </p>
            </div>

            <div className="flex justify-center md:justify-end">
              {rightOpponentIdx !== null ? (
                <OpponentSeat
                  profile={BOT_PROFILES[rightOpponentIdx]}
                  avatarId={botAvatars[rightOpponentIdx - 1] ?? "dragon"}
                  cardCount={state.hands[rightOpponentIdx]?.length ?? 0}
                  isTurn={state.currentTurn === rightOpponentIdx}
                />
              ) : (
                <div className="hidden md:block" />
              )}
            </div>
          </div>

          {/* Wild Color Picker */}
          {state.pendingWildCard ? (
            <div className="mt-5 rounded-2xl border border-white/20 bg-white/10 p-4 text-center backdrop-blur-sm">
              <p className="mb-3 text-sm font-bold text-white">
                Choose the next active color:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => applyCardPlay(0, state.pendingWildCard!, c)}
                    className={`rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition ${COLOR_BTN[c]}`}
                  >
                    {COLOR_LABELS[c]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Bottom Player Area */}
          <div className="mt-6 space-y-4 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <PlayerAvatar avatarId={user?.avatarId ?? "cat"} size="xs" />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                    Your Hand ({myHand.length})
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {playableCount} playable {playableCount === 1 ? "card" : "cards"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                    state.currentTurn === 0
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                      : "border-white/15 bg-white/10 text-slate-300"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      state.currentTurn === 0 ? "bg-emerald-400" : "bg-slate-400"
                    }`}
                  />
                  {state.currentTurn === 0 ? "YOUR TURN" : "WAITING..."}
                </span>

                <button
                  type="button"
                  disabled={
                    state.currentTurn !== 0 ||
                    state.drawnThisTurn ||
                    isPaused ||
                    Boolean(state.pendingWildCard)
                  }
                  onClick={() => handleDrawCard(0)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-45 ${
                    state.currentTurn === 0 &&
                    !state.drawnThisTurn &&
                    !state.pendingWildCard
                      ? playableCount === 0
                        ? "border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.55)] animate-pulse"
                        : "border-sky-400/70 bg-sky-500/20 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)] hover:bg-sky-500/30"
                      : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Draw
                </button>

                {state.currentTurn === 0 && state.drawnThisTurn ? (
                  <button
                    type="button"
                    disabled={isPaused || Boolean(state.pendingWildCard)}
                    onClick={handlePassTurn}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/25 disabled:opacity-45"
                  >
                    Pass Turn
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={myHand.length > 2 || state.splashCalled}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      splashCalled: true,
                      lastAction: "You called SPLASH!",
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    state.splashCalled
                      ? "bg-emerald-500 text-white"
                      : myHand.length <= 2
                        ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30 hover:bg-rose-600"
                        : "border border-white/15 bg-white/10 text-slate-300 opacity-50"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {state.splashCalled ? "Splashed!" : "Splash!"}
                </button>
              </div>
            </div>

            {/* Fanned Hand */}
            <div className="flex flex-wrap items-end justify-center gap-2 pt-2 sm:gap-2.5">
              {myHand.map((card) => {
                const canPlay =
                  state.currentTurn === 0 &&
                  !isPaused &&
                  !state.pendingWildCard &&
                  isPlayableCard(card, topCard, state.activeColor);

                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={!canPlay}
                    onClick={() => handleHumanCardClick(card)}
                    aria-label={`${card.color === "wild" ? "Wild" : COLOR_LABELS[card.color]} ${card.value}`}
                    className={`transition-all duration-150 ${
                      canPlay
                        ? "-translate-y-1.5 hover:-translate-y-3 ring-2 ring-white/90 rounded-xl shadow-lg shadow-white/15"
                        : "opacity-55"
                    }`}
                  >
                    <ColorSplashCardFace
                      card={card}
                      className="h-24 w-16 sm:h-28 sm:w-20"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </GameShell>
  );
}
