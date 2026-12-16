"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GameIcon } from "@/components/games/GameIcon";
import { formatDuration } from "@/components/games/GameShell";

export function MatchmakingClient() {
  const router = useRouter();
  const [searching, setSearching] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!searching) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    const poller = window.setInterval(async () => {
      try {
        const res = await fetch("/api/matchmaking/status", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          status: string;
          roomCode?: string;
        };
        if (data.status === "matched" && data.roomCode) {
          setSearching(false);
          router.push(`/rooms/${data.roomCode}`);
        } else if (data.status === "idle") {
          setSearching(false);
        }
      } catch {
        // Retry on next poll
      }
    }, 1200);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(poller);
    };
  }, [router, searching]);

  async function handleStartSearch() {
    setError(null);
    setElapsedSeconds(0);
    try {
      const res = await fetch("/api/matchmaking/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: "connect-four" }),
      });
      const data = (await res.json()) as {
        status?: string;
        roomCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Could not start matchmaking.");
        return;
      }
      if (data.status === "matched" && data.roomCode) {
        router.push(`/rooms/${data.roomCode}`);
        return;
      }
      setSearching(true);
    } catch {
      setError("Network error while joining matchmaking.");
    }
  }

  async function handleCancelSearch() {
    setSearching(false);
    await fetch("/api/matchmaking/cancel", { method: "POST" }).catch(() => {});
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Find a Match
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

      <Card className="max-w-xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <GameIcon slug="connect-four" size="md" />
            <div className="space-y-1">
              <Badge tone="primary">1v1 Multiplayer</Badge>
              <h2 className="font-display text-2xl font-extrabold text-ink">
                Connect Four
              </h2>
              <p className="text-sm text-muted">
                2 players · 1v1
              </p>
            </div>
          </div>
        </div>

        {searching ? (
          <div className="space-y-4 rounded-2xl border border-secondary/35 bg-secondary/10 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-ink">
                <Loader2
                  className="h-4 w-4 animate-spin text-secondary"
                  aria-hidden="true"
                />
                <span>Searching for an opponent...</span>
              </div>
              <span className="font-mono text-sm font-bold text-secondary">
                {formatDuration(elapsedSeconds)}
              </span>
            </div>

            {elapsedSeconds >= 20 ? (
              <p className="text-xs text-muted">
                Still searching — tip: you can also test 2-player matchmaking
                using a second account in an Incognito window, or create a{" "}
                <strong>Private Room</strong>.
              </p>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancelSearch}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel Search
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={handleStartSearch}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Find Connect Four Match
            </Button>
            <Button href="/rooms" variant="outline" size="lg">
              Use Private Room Instead
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
