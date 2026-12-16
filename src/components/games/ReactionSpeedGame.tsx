"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useSavedGameDraft } from "@/lib/games/saved-game";
import type { GameDefinition } from "@/types/games";
import { GameShell } from "./GameShell";
import { MatchResultCard } from "./MatchResultCard";
import { PausedGameCard } from "./PausedGameCard";

type Phase = "idle" | "waiting" | "go" | "false_start" | "round_done" | "finished";

interface SavedReactionDraft {
  round: number;
  resultsMs: number[];
  elapsedSeconds: number;
}

const TOTAL_ROUNDS = 5;

export function ReactionSpeedGame({ game }: { game: GameDefinition }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(1);
  const [resultsMs, setResultsMs] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saving",
  );

  const goTimestampRef = useRef<number>(0);
  const delayTimerRef = useRef<number | null>(null);
  const savedRef = useRef(false);

  const { saved, save, clear } =
    useSavedGameDraft<SavedReactionDraft>("reaction-speed");
  const showResumePrompt =
    phase !== "finished" &&
    !resumeDismissed &&
    saved !== null &&
    resultsMs.length === 0;
  const effectivelyPaused = isPaused || showResumePrompt;

  const clearDelayTimer = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === "finished" || effectivelyPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [effectivelyPaused, phase]);

  useEffect(() => {
    if (phase === "finished") {
      clear();
      return;
    }
    if (resultsMs.length > 0) {
      save({ round, resultsMs, elapsedSeconds });
    }
  }, [clear, elapsedSeconds, phase, resultsMs, round, save]);

  useEffect(() => clearDelayTimer, [clearDelayTimer]);

  const persistCompletion = useCallback(
    async (avgMs: number, finalSeconds: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      setSaveStatus("saving");
      try {
        const res = await fetch("/api/matches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: "reaction-speed",
            mode: "solo",
            outcome: "completed",
            durationSeconds: finalSeconds,
            movesCount: TOTAL_ROUNDS,
            metadata: { averageMs: avgMs },
          }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    },
    [],
  );

  const startRound = useCallback(() => {
    clearDelayTimer();
    setPhase("waiting");
    const delayMs = 1400 + Math.floor(Math.random() * 2200);
    delayTimerRef.current = window.setTimeout(() => {
      goTimestampRef.current = performance.now();
      setPhase("go");
    }, delayMs);
  }, [clearDelayTimer]);

  const handleRestart = useCallback(() => {
    clearDelayTimer();
    clear();
    setPhase("idle");
    setRound(1);
    setResultsMs([]);
    setLastMs(null);
    setElapsedSeconds(0);
    setIsPaused(false);
    setResumeDismissed(true);
    setSaveStatus("saving");
    savedRef.current = false;
  }, [clear, clearDelayTimer]);

  const handleContinueSaved = useCallback(() => {
    if (!saved) {
      setIsPaused(false);
      return;
    }
    setRound(saved.round);
    setResultsMs(saved.resultsMs);
    setElapsedSeconds(saved.elapsedSeconds);
    setPhase("round_done");
    setResumeDismissed(true);
    setIsPaused(false);
  }, [saved]);

  const handleTogglePause = useCallback(() => {
    clearDelayTimer();
    setIsPaused((prev) => {
      const next = !prev;
      if (next && (phase === "waiting" || phase === "go")) {
        setPhase("idle");
      }
      return next;
    });
  }, [clearDelayTimer, phase]);

  const handleTrigger = useCallback(() => {
    if (phase === "idle" || phase === "round_done" || phase === "false_start") {
      startRound();
      return;
    }

    if (phase === "waiting") {
      clearDelayTimer();
      setPhase("false_start");
      return;
    }

    if (phase === "go") {
      const reactionMs = Math.max(
        1,
        Math.round(performance.now() - goTimestampRef.current),
      );
      const nextResults = [...resultsMs, reactionMs];
      setLastMs(reactionMs);
      setResultsMs(nextResults);

      if (nextResults.length >= TOTAL_ROUNDS) {
        const avg = Math.round(
          nextResults.reduce((sum, val) => sum + val, 0) / nextResults.length,
        );
        setPhase("finished");
        void persistCompletion(avg, elapsedSeconds);
      } else {
        setRound((prev) => prev + 1);
        setPhase("round_done");
      }
    }
  }, [clearDelayTimer, elapsedSeconds, persistCompletion, phase, resultsMs, startRound]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && phase !== "finished") {
        event.preventDefault();
        handleTrigger();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTrigger, phase]);

  const averageMs =
    resultsMs.length > 0
      ? Math.round(resultsMs.reduce((s, v) => s + v, 0) / resultsMs.length)
      : 0;

  return (
    <GameShell
      game={game}
      modeLabel={`Party Reflex · ${TOTAL_ROUNDS} Rounds`}
      elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
      movesCount={showResumePrompt && saved ? saved.resultsMs.length : resultsMs.length}
      isPaused={effectivelyPaused}
      onTogglePause={
        phase === "finished" || showResumePrompt ? undefined : handleTogglePause
      }
      onRestart={handleRestart}
    >
      {phase === "finished" ? (
        <MatchResultCard
          title={`Average Reaction: ${averageMs} ms`}
          subtitle="You completed all 5 reflex rounds!"
          badgeText="Reflex Challenge Complete"
          badgeTone="amber"
          durationSeconds={elapsedSeconds}
          movesCount={TOTAL_ROUNDS}
          extraLabel="Average Speed"
          extraValue={`${averageMs} ms`}
          saveStatus={saveStatus}
          onPlayAgain={handleRestart}
        />
      ) : null}

      {effectivelyPaused && phase !== "finished" ? (
        <PausedGameCard
          isSavedResume={showResumePrompt}
          elapsedSeconds={showResumePrompt && saved ? saved.elapsedSeconds : elapsedSeconds}
          movesCount={showResumePrompt && saved ? saved.resultsMs.length : resultsMs.length}
          onContinue={
            showResumePrompt ? handleContinueSaved : handleTogglePause
          }
          onRestart={handleRestart}
        />
      ) : (
        <Card className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="amber">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Round {Math.min(round, TOTAL_ROUNDS)} of {TOTAL_ROUNDS}
          </Badge>
          <span className="text-xs font-semibold text-muted">
            Click/Tap the pad or press Spacebar
          </span>
        </div>

        <button
          type="button"
          disabled={phase === "finished"}
          onClick={handleTrigger}
          className={`flex min-h-[16rem] w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 p-6 text-center transition-all ${
            phase === "go"
              ? "border-secondary bg-secondary text-white scale-[1.01]"
              : phase === "waiting"
                ? "border-primary bg-primary/15 text-ink"
                : phase === "false_start"
                  ? "border-amber bg-amber/20 text-ink"
                  : "border-line bg-surface-soft/70 text-ink hover:border-primary/40"
          }`}
        >
          <span className="font-display text-3xl font-extrabold sm:text-4xl">
            {phase === "idle"
              ? "Tap or Press Space to Start"
              : phase === "waiting"
                ? "Wait for Green..."
                : phase === "go"
                  ? "TAP NOW!"
                  : phase === "false_start"
                    ? "Too Soon! Tap to Retry"
                    : phase === "round_done"
                      ? `${lastMs} ms! Tap for Round ${round}`
                      : `Finished · Avg ${averageMs} ms`}
          </span>
          <span className="text-sm opacity-85">
            {phase === "waiting"
              ? "Hold steady until the box turns bright green."
              : phase === "go"
                ? "Quick!"
                : "5 rounds total"}
          </span>
        </button>

        {resultsMs.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {resultsMs.map((ms, idx) => (
              <Badge key={`${idx}-${ms}`} tone="neutral">
                R{idx + 1}: {ms} ms
              </Badge>
            ))}
          </div>
        ) : null}
      </Card>
      )}
    </GameShell>
  );
}
