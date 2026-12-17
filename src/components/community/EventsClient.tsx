"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Check, Eye, Lock, Play, Sparkles } from "lucide-react";
import { GameIcon } from "@/components/games/GameIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TierBadgeIcon } from "@/components/progression/TierBadgeIcon";
import {
  SEASONAL_TIERS,
  type CommunityEventItem,
  type LiveRoomPreview,
} from "@/types/community";

export function EventsClient() {
  const [events, setEvents] = useState<CommunityEventItem[]>([]);
  const [liveRooms, setLiveRooms] = useState<LiveRoomPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [evRes, liveRes] = await Promise.all([
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/rooms/live", { cache: "no-store" }),
      ]);
      if (evRes.ok) {
        const evData = (await evRes.json()) as {
          events?: CommunityEventItem[];
        };
        setEvents(evData.events ?? []);
      }
      if (liveRes.ok) {
        const liveData = (await liveRes.json()) as {
          liveRooms?: LiveRoomPreview[];
        };
        setLiveRooms(liveData.liveRooms ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleClaim(eventId: string) {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/events/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
    const data = (await res.json()) as {
      bonusPoints?: number;
      error?: string;
    };
    if (!res.ok) {
      setError(data.error ?? "Could not claim reward.");
      return;
    }
    setFeedback(
      `Claimed +${data.bonusPoints} Platform Points & Season 1 Challenger cosmetics!`,
    );
    await loadData();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Events
        </h1>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium text-primary"
        >
          {error}
        </p>
      ) : null}

      {feedback ? (
        <p className="rounded-2xl border border-secondary/40 bg-secondary/10 px-4 py-3 text-sm font-medium text-secondary">
          {feedback}
        </p>
      ) : null}

      {/* Daily & Weekly Events */}
      {loading ? (
        <Card>
          <p className="text-sm text-muted">Loading...</p>
        </Card>
      ) : (
        <>
          {(["Daily", "Weekly"] as const).map((period) => {
            const list = events.filter((e) => e.seasonTag === period);
            if (list.length === 0) return null;

            return (
              <section key={period} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    {period} Events
                  </h2>
                  <span className="text-xs font-medium text-muted">
                    {period === "Daily"
                      ? "Renews every day"
                      : "Renews every week"}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((ev) => {
                    const gameLabel =
                      ev.gameSlug === "sudoku"
                        ? "Sudoku"
                        : ev.gameSlug === "reaction-speed"
                          ? "Reaction Speed"
                          : "Connect Four";

                    return (
                      <Card
                        key={ev.id}
                        className="flex flex-col justify-between gap-4 border-line bg-surface p-5 shadow-sm transition hover:border-primary/40"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <GameIcon slug={ev.gameSlug} size="sm" />
                              <Badge
                                tone={period === "Daily" ? "primary" : "secondary"}
                              >
                                {ev.seasonTag}
                              </Badge>
                            </div>
                            <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-display text-xs font-extrabold text-amber-600 dark:text-amber-400">
                              +{ev.bonusPoints} PTS
                            </span>
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-display text-lg font-extrabold text-ink">
                              {ev.title}
                            </h3>
                            <p className="text-xs leading-relaxed text-muted">
                              {ev.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-3.5">
                          <Button
                            href={`/play/${ev.gameSlug}`}
                            variant="primary"
                            size="sm"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            Play {gameLabel}
                          </Button>

                          {ev.claimed ? (
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Claimed
                            </span>
                          ) : ev.eligible ? (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => handleClaim(ev.id)}
                            >
                              <Sparkles
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Claim Reward
                            </Button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-soft px-3 py-1.5 text-xs font-semibold text-muted">
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              Locked
                            </span>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </>
      )}

      {/* Live Spectator Matches */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-ink">
          Live Matches
        </h2>
        <Card className="p-4">
          {liveRooms.length === 0 ? (
            <p className="text-sm text-muted">No live matches right now.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {liveRooms.map((room) => (
                <div
                  key={room.code}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-soft/60 p-4"
                >
                  <div>
                    <p className="font-display text-sm font-extrabold text-ink">
                      {room.player1Name} vs {room.player2Name}
                    </p>
                    <p className="text-xs text-muted">
                      Connect Four · {room.movesCount} moves · Code {room.code}
                    </p>
                  </div>
                  <Link
                    href={`/rooms/${room.code}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Watch
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* Seasonal Ranked Tiers */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-ink">
          Ranked Tiers
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEASONAL_TIERS.map((tier) => (
            <Card key={tier.name} className="space-y-1.5 p-4">
              <div className="flex items-center justify-between">
                <TierBadgeIcon tierName={tier.name} className="h-12 w-14" />
                <Badge tone={tier.tone}>{tier.minRating}+ ELO</Badge>
              </div>
              <p className="font-display text-lg font-extrabold text-ink">
                {tier.name}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
