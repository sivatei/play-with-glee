"use client";

import { CheckCircle2, RotateCcw, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDuration } from "./GameShell";

interface MatchResultCardProps {
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone?: "primary" | "secondary" | "amber" | "indigo";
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
  durationSeconds,
  movesCount,
  extraLabel,
  extraValue,
  saveStatus,
  onPlayAgain,
}: MatchResultCardProps) {
  return (
    <Card className="space-y-5 border-primary/35">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Badge tone={badgeTone}>
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {badgeText}
          </Badge>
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

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface-soft/70 p-3.5">
          <p className="text-xs text-muted">Time</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-ink">
            {formatDuration(durationSeconds)}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-soft/70 p-3.5">
          <p className="text-xs text-muted">Moves</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-ink">
            {movesCount}
          </p>
        </div>
        {extraLabel && extraValue ? (
          <div className="rounded-2xl border border-line bg-surface-soft/70 p-3.5">
            <p className="text-xs text-muted">{extraLabel}</p>
            <p className="mt-0.5 font-display text-xl font-extrabold text-primary">
              {extraValue}
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="primary" onClick={onPlayAgain}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Play Again
        </Button>
        <Button href="/profile" variant="outline">
          View Profile Stats
        </Button>
        <Button href="/games" variant="ghost">
          Back to Game Library
        </Button>
      </div>
    </Card>
  );
}
