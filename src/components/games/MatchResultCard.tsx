"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Flag,
  RotateCcw,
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

function getAwardImageSrc(
  isWinFallback: boolean,
  placement?: number,
  totalPlayers?: number,
): string | null {
  // Multi-player (3+ players): ranked badges for 1st..5th, NO badge for last player
  if (placement !== undefined && totalPlayers !== undefined && totalPlayers >= 3) {
    if (placement >= totalPlayers) return null; // Last player loses -> no badge
    if (placement === 1) return "/awards/1st.png";
    if (placement === 2) return "/awards/2nd.png";
    if (placement === 3) return "/awards/3rd.png";
    if (placement === 4) return "/awards/4th.png";
    if (placement === 5) return "/awards/5th.png";
    return null;
  }

  // 2-player or solo games: Trophy only for winner, no badge for loser
  if (placement !== undefined) {
    return placement === 1 ? "/awards/trophy.png" : null;
  }
  return isWinFallback ? "/awards/trophy.png" : null;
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

  const isWinFallback =
    badgeTone === "secondary" ||
    /\b(win|won|winner|champion|completed|solved|#1)\b/i.test(
      `${badgeText} ${title}`,
    );

  const awardSrc = getAwardImageSrc(isWinFallback, placement, totalPlayers);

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
        {awardSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={awardSrc}
            alt={badgeText}
            className="h-20 w-20 rounded-full object-cover shadow-md"
            draggable={false}
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-500/40 bg-rose-500/15 text-rose-400">
            <Flag className="h-7 w-7" aria-hidden="true" />
          </div>
        )}

        <Badge tone={badgeTone}>{badgeText}</Badge>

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
