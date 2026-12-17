"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Calendar, Gamepad2, Trophy, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerTitleTag } from "@/components/progression/PlayerTitleTag";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { GAMES_CATALOG, isPlayable } from "@/lib/games-catalog";
import { getCosmeticByKey, type LeaderboardEntry } from "@/types/progression";

type LeaderboardTab = "global" | "weekly" | "game" | "friends";

const TABS: { id: LeaderboardTab; label: string; metricLabel: string }[] = [
  { id: "global", label: "Global Points", metricLabel: "Platform Points" },
  { id: "weekly", label: "Weekly Points", metricLabel: "Weekly Points" },
  { id: "game", label: "Game Ratings", metricLabel: "Skill Rating" },
  { id: "friends", label: "Friends", metricLabel: "Platform Points" },
];

const RANKED_GAMES = GAMES_CATALOG.filter(
  (g) => g.modes.includes("1v1") || g.modes.includes("Multiplayer"),
);

export function LeaderboardsClient() {
  const [tab, setTab] = useState<LeaderboardTab>("global");
  const [gameSlug, setGameSlug] = useState<string>("connect-four");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const query =
          tab === "game" ? `tab=${tab}&game=${encodeURIComponent(gameSlug)}` : `tab=${tab}`;
        const res = await fetch(`/api/leaderboards?${query}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          entries?: LeaderboardEntry[];
          currentUserId?: string | null;
          requiresAuth?: boolean;
        };
        if (cancelled) return;
        setEntries(data.entries ?? []);
        setCurrentUserId(data.currentUserId ?? null);
        setRequiresAuth(Boolean(data.requiresAuth));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [tab, gameSlug]);

  const activeTabMeta = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Leaderboards
        </h1>
      </div>

      <p className="text-xs text-muted sm:text-sm">
        Points come from any game. Skill ratings only change in 1v1
        multiplayer.
      </p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? "bg-primary text-white"
                  : "border border-line bg-surface text-ink hover:border-primary/40"
              }`}
            >
              {item.id === "global" ? (
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              ) : item.id === "weekly" ? (
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              ) : item.id === "game" ? (
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Game selector when viewing Game Ratings */}
      {tab === "game" ? (
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="leaderboard-game-select"
            className="text-xs font-semibold text-muted sm:text-sm"
          >
            Game
          </label>
          <select
            id="leaderboard-game-select"
            value={gameSlug}
            onChange={(e) => setGameSlug(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink outline-none transition-colors hover:border-primary/40 focus:border-primary sm:text-sm"
          >
            {RANKED_GAMES.map((game) => {
              const playable = isPlayable(game);
              return (
                <option key={game.slug} value={game.slug}>
                  {playable ? game.title : `${game.title} (Coming soon)`}
                </option>
              );
            })}
          </select>
        </div>
      ) : null}

      {/* Table */}
      <Card className="p-4 sm:p-6">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">
            Loading rankings...
          </p>
        ) : requiresAuth ? (
          <div className="space-y-3 py-8 text-center">
            <p className="text-sm text-muted">
              Log in to compare rankings with your friends.
            </p>
            <Button href="/login?next=/leaderboards" variant="primary" size="sm">
              Log In
            </Button>
          </div>
        ) : entries.length === 0 ? (
          <div className="space-y-3 py-8 text-center">
            <p className="text-sm text-muted">
              No ranked players in this board yet — play a match to claim #1!
            </p>
            <Button href="/games" variant="outline" size="sm">
              Browse Games
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {entries.map((entry) => {
              const isMe = entry.userId === currentUserId;
              const frame = getCosmeticByKey(entry.equippedFrame);
              const rankCardClass =
                entry.rank === 1
                  ? "border-amber-400 bg-gradient-to-r from-amber-500/15 via-amber-400/5 to-transparent ring-1 ring-amber-400/40"
                  : entry.rank === 2
                    ? "border-slate-400 bg-gradient-to-r from-slate-400/15 via-slate-300/5 to-transparent ring-1 ring-slate-400/35"
                    : entry.rank === 3
                      ? "border-orange-500/75 bg-gradient-to-r from-orange-500/15 via-amber-600/5 to-transparent ring-1 ring-orange-500/35"
                      : isMe
                        ? "border-primary bg-primary/10"
                        : "border-line bg-surface-soft/50";
              const rankBadgeClass =
                entry.rank === 1
                  ? "bg-amber-500 text-white"
                  : entry.rank === 2
                    ? "bg-slate-400 text-white"
                    : entry.rank === 3
                      ? "bg-orange-600 text-white"
                      : "text-muted";

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3 sm:gap-4 sm:p-3.5 ${rankCardClass}`}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold ${rankBadgeClass}`}
                    >
                      #{entry.rank}
                    </span>
                    <Link
                      href={`/players/${entry.playerId}`}
                      className="flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-85 sm:gap-3"
                    >
                      <PlayerAvatar
                        avatarId={entry.avatarId}
                        size="md"
                        frameKey={entry.equippedFrame}
                        className={frame?.previewClass ?? "ring-1 ring-line"}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="truncate font-display text-sm font-extrabold text-ink hover:underline sm:text-base">
                            {entry.username}
                          </span>
                          <PlayerTitleTag title={entry.equippedTitle} />
                          {isMe ? <Badge tone="primary">You</Badge> : null}
                        </div>
                        <p className="truncate text-xs text-muted">
                          {entry.playerId} · {entry.secondaryLabel}
                        </p>
                      </div>
                    </Link>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-extrabold text-primary">
                      {entry.score}
                    </p>
                    <p className="text-[11px] font-semibold text-muted">
                      {activeTabMeta.metricLabel}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
