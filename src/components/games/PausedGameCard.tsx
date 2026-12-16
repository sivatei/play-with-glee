"use client";

import { Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDuration } from "./GameShell";

interface PausedGameCardProps {
  isSavedResume: boolean;
  elapsedSeconds: number;
  movesCount: number;
  onContinue: () => void;
  onRestart: () => void;
}

export function PausedGameCard({
  isSavedResume,
  elapsedSeconds,
  movesCount,
  onContinue,
  onRestart,
}: PausedGameCardProps) {
  return (
    <Card className="mx-auto max-w-md space-y-5 text-center">
      <Badge tone="amber">
        {isSavedResume ? "Unfinished Game" : "Game Paused"}
      </Badge>
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-extrabold text-ink">
          {isSavedResume ? "Continue your game?" : "Paused"}
        </h2>
        <p className="text-sm text-muted">
          Time: {formatDuration(elapsedSeconds)} · Moves: {movesCount}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="primary" onClick={onContinue}>
          <Play className="h-4 w-4" aria-hidden="true" />
          Continue
        </Button>
        <Button type="button" variant="outline" onClick={onRestart}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Restart
        </Button>
      </div>
    </Card>
  );
}
