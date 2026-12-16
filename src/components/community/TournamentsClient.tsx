"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, Play, Plus, RefreshCw, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { TournamentSummary } from "@/types/community";

export function TournamentsClient() {
  const [tournaments, setTournaments] = useState<TournamentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTournaments = useCallback(async () => {
    try {
      const res = await fetch("/api/tournaments", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { tournaments?: TournamentSummary[] };
      setTournaments(data.tournaments ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTournaments();
  }, [loadTournaments]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setCreating(true);
    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not create tournament.");
        return;
      }
      setTitle("");
      setFeedback("Tournament created! Share it so up to 4 players can join.");
      await loadTournaments();
    } finally {
      setCreating(false);
    }
  }

  async function runAction(id: string, action: "join" | "start" | "sync") {
    setError(null);
    setFeedback(null);
    const res = await fetch(`/api/tournaments/${id}/${action}`, {
      method: "POST",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? `Could not ${action} tournament.`);
      return;
    }
    await loadTournaments();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Tournaments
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

      {/* Create Tournament */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-extrabold text-ink">
          Host a 4-Player Connect Four Bracket
        </h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tournament name (e.g. Friday Glee Cup)..."
            className="flex-1 rounded-full border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
          />
          <Button type="submit" variant="primary" disabled={creating}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {creating ? "Creating..." : "Create Bracket"}
          </Button>
        </form>
      </Card>

      {/* Tournament List */}
      {loading ? (
        <Card>
          <p className="text-sm text-muted">Loading tournaments...</p>
        </Card>
      ) : tournaments.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No tournaments created yet — host the first bracket above!
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {tournaments.map((t) => (
            <Card key={t.id} className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        t.status === "completed"
                          ? "secondary"
                          : t.status === "in_progress"
                            ? "primary"
                            : "indigo"
                      }
                    >
                      {t.status === "open"
                        ? "Open Registration"
                        : t.status === "in_progress"
                          ? "Bracket Live"
                          : "Completed"}
                    </Badge>
                    <Badge tone="neutral">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      {t.participantCount}/{t.maxPlayers} Players
                    </Badge>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-ink">
                    {t.title}
                  </h2>
                  {t.winnerName ? (
                    <p className="text-sm font-bold text-secondary">
                      🏆 Champion: {t.winnerName}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {t.status === "open" && !t.isJoined ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => runAction(t.id, "join")}
                    >
                      Join Bracket
                    </Button>
                  ) : null}
                  {t.status === "open" &&
                  t.isCreator &&
                  t.participantCount >= 2 ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => runAction(t.id, "start")}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Start Now
                    </Button>
                  ) : null}
                  {t.status === "in_progress" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => runAction(t.id, "sync")}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Sync Bracket
                    </Button>
                  ) : null}
                </div>
              </div>

              {t.matches.length > 0 ? (
                <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  {t.matches.map((m) => (
                    <div
                      key={`${m.round}-${m.matchIndex}`}
                      className="space-y-2 rounded-2xl border border-line bg-surface-soft/60 p-4 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <Badge tone="neutral">
                          {m.round === 2 ? "Finals" : `Round ${m.round}`}
                        </Badge>
                        {m.winnerName ? (
                          <Badge tone="secondary">Won: {m.winnerName}</Badge>
                        ) : null}
                      </div>
                      <p className="font-semibold text-ink">
                        {m.player1Name ?? "TBD"} vs {m.player2Name ?? "TBD"}
                      </p>
                      {m.roomCode && !m.winnerId ? (
                        <Link
                          href={`/rooms/${m.roomCode}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Open Match / Watch Live ({m.roomCode})
                        </Link>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
