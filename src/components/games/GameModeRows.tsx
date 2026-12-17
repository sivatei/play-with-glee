"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { isPlayable } from "@/lib/games-catalog";
import type { GameDefinition, GameMode } from "@/types/games";
import { HostRoomButton } from "./HostRoomButton";

const MODE_COPY: Record<GameMode, { title: string; hint: string; cta: string }> = {
  Solo: { title: "Solo", hint: "Play on your own", cta: "Play" },
  "1v1": {
    title: "Versus",
    hint: "Against the computer or a friend on this device",
    cta: "Play",
  },
  Multiplayer: { title: "Multiplayer", hint: "Play with a group", cta: "Play" },
  "Private Room": {
    title: "Private room",
    hint: "Host a room and share the code",
    cta: "Host",
  },
  "Public Matchmaking": {
    title: "Matchmaking",
    hint: "Get paired with another player",
    cta: "Match",
  },
};

export function GameModeRows({ game }: { game: GameDefinition }) {
  const playable = isPlayable(game);

  return (
    <ul className="space-y-2.5">
      {game.modes.map((mode) => {
        const copy = MODE_COPY[mode];
        return (
          <li
            key={mode}
            className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 pl-4 glee-card-shadow"
          >
            <div className="min-w-0">
              <p className="font-display text-base font-extrabold text-ink">
                {copy.title}
              </p>
              <p className="truncate text-xs text-muted">{copy.hint}</p>
            </div>

            <div className="w-28 shrink-0">
              {!playable ? (
                <span className="block rounded-full border border-line bg-surface-soft px-3 py-2 text-center text-xs font-semibold text-muted">
                  Soon
                </span>
              ) : mode === "Private Room" ? (
                <HostRoomButton
                  gameSlug={game.slug}
                  variant="outline"
                  size="sm"
                >
                  {copy.cta}
                </HostRoomButton>
              ) : mode === "Public Matchmaking" ? (
                <Button
                  href={`/matchmaking?game=${game.slug}`}
                  variant="outline"
                  size="sm"
                  className="w-full whitespace-nowrap"
                >
                  {copy.cta}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  href={`/play/${game.slug}`}
                  variant="primary"
                  size="sm"
                  className="w-full"
                >
                  {copy.cta}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BackToGames() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-primary"
    >
      ← Games
    </Link>
  );
}
