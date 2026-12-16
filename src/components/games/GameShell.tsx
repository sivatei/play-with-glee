"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Clock, Pause, Play, RotateCcw } from "lucide-react";
import { GameIcon } from "@/components/games/GameIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameDefinition } from "@/types/games";

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface GameShellProps {
  game: GameDefinition;
  modeLabel: string;
  elapsedSeconds: number;
  movesCount: number;
  isPaused?: boolean;
  onTogglePause?: () => void;
  onRestart: () => void;
  toolbarExtra?: ReactNode;
  children: ReactNode;
}

export function GameShell({
  game,
  modeLabel,
  elapsedSeconds,
  movesCount,
  isPaused = false,
  onTogglePause,
  onRestart,
  toolbarExtra,
  children,
}: GameShellProps) {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/games/${game.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {game.title} Details
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {onTogglePause ? (
            <Button
              type="button"
              variant={isPaused ? "secondary" : "outline"}
              size="sm"
              onClick={onTogglePause}
            >
              {isPaused ? (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Continue
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Pause
                </>
              )}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowRules((prev) => !prev)}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {showRules ? "Hide Rules" : "Rules"}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onRestart}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            New Game
          </Button>
        </div>
      </div>

      {/* Shared Game Header */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <GameIcon slug={game.slug} size="sm" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-ink">
                  {game.title}
                </h1>
                <Badge tone={game.accent}>{modeLabel}</Badge>
              </div>
              <p className="text-xs text-muted">{game.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {toolbarExtra}
            <div className="flex items-center gap-2 rounded-full border border-line bg-surface-soft/70 px-3.5 py-1.5 text-xs font-semibold text-ink">
              <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{formatDuration(elapsedSeconds)}</span>
            </div>
            <div className="rounded-full border border-line bg-surface-soft/70 px-3.5 py-1.5 text-xs font-semibold text-ink">
              Moves: {movesCount}
            </div>
          </div>
        </div>
      </Card>

      {/* Collapsible Rules Drawer */}
      {showRules ? (
        <Card className="space-y-3 bg-surface-soft/60">
          <h2 className="font-display text-lg font-extrabold text-ink">
            How to Play {game.title}
          </h2>
          <p className="text-sm text-ink">{game.instructions.objective}</p>
          <ul className="space-y-1.5 text-sm text-muted">
            {game.instructions.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {children}
    </div>
  );
}
