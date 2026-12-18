"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Flag,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDuration } from "./GameShell";

interface MatchResultCardProps {
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone?: "primary" | "secondary" | "amber" | "indigo";
  placement?: number;
  totalPlayers?: number;
  durationSeconds: number;
  movesCount: number;
  extraLabel?: string;
  extraValue?: string;
  saveStatus: "saving" | "saved" | "error";
  onPlayAgain: () => void;
}

export function MatchResultCard({
  title,
  subtitle,
  badgeText,
  badgeTone = "secondary",
  placement,
  totalPlayers,
  durationSeconds,
  movesCount,
  extraLabel,
  extraValue,
  saveStatus,
  onPlayAgain,
}: MatchResultCardProps) {
  const [dismissed, setDismissed] = useState(false);

  const isLastPlace =
    placement !== undefined &&
    totalPlayers !== undefined &&
    placement >= totalPlayers;
  const isPodium =
    placement !== undefined &&
    (placement === 2 || placement === 3) &&
    !isLastPlace;
  const isWin =
    placement === 1 ||
    (!isPodium &&
      !isLastPlace &&
      (badgeTone === "secondary" ||
        /\b(win|won|winner|champion|completed|solved|#1)\b/i.test(
          `${badgeText} ${title}`,
        )));

  const medallionClass = isWin
    ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
    : isPodium && placement === 2
      ? "border-slate-300/60 bg-slate-300/15 text-slate-300"
      : isPodium && placement === 3
        ? "border-amber-700/60 bg-amber-700/15 text-amber-600"
        : "border-rose-500/40 bg-rose-500/15 text-rose-400";

  const cardContent = (
    <Card className="relative w-full max-w-lg space-y-5 border-primary/40 shadow-2xl">
      {!dismissed ? (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close popup"
          className="absolute right-4 top-4 rounded-xl border border-line bg-surface-soft/80 p-1.5 text-muted transition hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <div className="flex flex-col items-center space-y-3 text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full border-2 ${medallionClass}`}
        >
          {isWin ? (
            <Trophy className="h-8 w-8" aria-hidden="true" />
          ) : isPodium ? (
            <Award className="h-8 w-8" aria-hidden="true" />
          ) : (
            <Flag className="h-7 w-7" aria-hidden="true" />
          )}
        </div>

        <Badge tone={badgeTone}>
          {isWin ? (
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          ) : isPodium ? (
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
          ) : null}
          {badgeText}
        </Badge>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-extrabold text-ink">
            {title}
          </h2>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <CheckCircle2
            className={`h-4 w-4 ${
              saveStatus === "saved" ? "text-secondary" : "text-muted"
            }`}
            aria-hidden="true"
          />
          <span className="text-muted">
            {saveStatus === "saving"
              ? "Saving match stats..."
              : saveStatus === "saved"
                ? "Stats saved to your profile"
                : "Could not save stats"}
          </span>
        </div>
      </div>

      <div
        className={`grid gap-3 ${
          extraLabel && extraValue ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        <div className="rounded-2xl border border-line bg-surface-soft/70 p-3 text-center">
          <p className="text-xs text-muted">Time</p>
          <p className="mt-0.5 font-display text-lg font-extrabold text-ink sm:text-xl">
            {formatDuration(durationSeconds)}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-soft/70 p-3 text-center">
          <p className="text-xs text-muted">Moves</p>
          <p className="mt-0.5 font-display text-lg font-extrabold text-ink sm:text-xl">
            {movesCount}
          </p>
        </div>
        {extraLabel && extraValue ? (
          <div className="rounded-2xl border border-line bg-surface-soft/70 p-3 text-center">
            <p className="text-xs text-muted">{extraLabel}</p>
            <p className="mt-0.5 font-display text-lg font-extrabold text-primary sm:text-xl">
              {extraValue}
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        <Button type="button" variant="primary" onClick={onPlayAgain}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          New Game
        </Button>
        <Button href="/profile" variant="secondary">
          Profile Stats
        </Button>
        <Button href="/games" variant="outline">
          All Games
        </Button>
      </div>
    </Card>
  );

  if (dismissed) {
    return <div className="mx-auto max-w-lg">{cardContent}</div>;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      {cardContent}
    </div>
  );
}
