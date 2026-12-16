"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { KeyRound, Loader2, Plus, Search, Swords, X } from "lucide-react";
import { GameIcon } from "@/components/games/GameIcon";
import { formatDuration } from "@/components/games/GameShell";
import { Button } from "@/components/ui/Button";
import { isPlayable } from "@/lib/games-catalog";
import type { GameDefinition } from "@/types/games";
import { HostRoomButton } from "./HostRoomButton";

type Filter = "all" | "solo" | "multiplayer";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "solo", label: "Solo" },
  { id: "multiplayer", label: "Multiplayer" },
];

function JoinRoomForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/rooms/${cleaned}/join`, { method: "POST" });
      if (res.status === 401) {
        router.push("/login?next=/");
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not join that room.");
        return;
      }
      router.push(`/rooms/${cleaned}`);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleJoin} className="space-y-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <KeyRound
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            autoFocus
            maxLength={8}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Room code"
            aria-label="Room code"
            className="w-full rounded-full border border-line bg-surface py-2.5 pr-4 pl-10 font-mono text-sm font-bold text-ink uppercase focus:border-primary focus:outline-none"
          />
        </div>
        <Button type="submit" variant="secondary" disabled={busy || !code.trim()}>
          {busy ? "Joining..." : "Go"}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-semibold text-primary">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function GameHub({ games }: { games: GameDefinition[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [joinOpen, setJoinOpen] = useState(false);

  // Inline matchmaking state
  const [searchingMatch, setSearchingMatch] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [matchError, setMatchError] = useState<string | null>(null);

  useEffect(() => {
    if (!searchingMatch) return;

    const timer = window.setInterval(() => {
      setWaitSeconds((prev) => prev + 1);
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
          setSearchingMatch(false);
          router.push(`/rooms/${data.roomCode}`);
        } else if (data.status === "idle") {
          setSearchingMatch(false);
        }
      } catch {
        // Retry on next poll
      }
    }, 1200);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(poller);
    };
  }, [router, searchingMatch]);

  async function startMatchmaking() {
    setMatchError(null);
    setWaitSeconds(0);
    setJoinOpen(false);
    try {
      const res = await fetch("/api/matchmaking/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: "connect-four" }),
      });
      if (res.status === 401) {
        router.push("/login?next=/");
        return;
      }
      const data = (await res.json()) as {
        status?: string;
        roomCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setMatchError(data.error ?? "Could not start matchmaking.");
        return;
      }
      if (data.status === "matched" && data.roomCode) {
        router.push(`/rooms/${data.roomCode}`);
        return;
      }
      setSearchingMatch(true);
    } catch {
      setMatchError("Network error while joining matchmaking.");
    }
  }

  async function cancelMatchmaking() {
    setSearchingMatch(false);
    await fetch("/api/matchmaking/cancel", { method: "POST" }).catch(() => {});
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((game) => {
      if (filter === "solo" && !game.modes.includes("Solo")) return false;
      if (filter === "multiplayer" && !game.modes.some((m) => m !== "Solo")) {
        return false;
      }
      if (q && !`${game.title} ${game.categoryName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [games, query, filter]);

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Games</h1>

      {/* Host / Join / Find Match */}
      <div className="space-y-3 sm:max-w-xl">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <HostRoomButton variant="primary" size="lg">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Host
          </HostRoomButton>
          <div>
            <Button
              type="button"
              variant={joinOpen ? "secondary" : "outline"}
              size="lg"
              className="w-full"
              aria-expanded={joinOpen}
              onClick={() => setJoinOpen((prev) => !prev)}
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Join
            </Button>
          </div>
          <div>
            <Button
              type="button"
              variant={searchingMatch ? "secondary" : "outline"}
              size="lg"
              className="w-full"
              onClick={searchingMatch ? cancelMatchmaking : startMatchmaking}
            >
              <Swords className="h-4 w-4" aria-hidden="true" />
              {searchingMatch ? "Cancel" : "Match"}
            </Button>
          </div>
        </div>

        {joinOpen ? <JoinRoomForm /> : null}

        {searchingMatch ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-secondary/35 bg-secondary/10 px-4 py-2.5 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-ink">
              <Loader2
                className="h-4 w-4 animate-spin text-secondary"
                aria-hidden="true"
              />
              Finding Connect Four match...
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-secondary">
                {formatDuration(waitSeconds)}
              </span>
              <button
                type="button"
                onClick={cancelMatchmaking}
                aria-label="Cancel matchmaking"
                className="text-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {matchError ? (
          <p role="alert" className="text-xs font-semibold text-primary">
            {matchError}
          </p>
        ) : null}
      </div>

      {/* Search + filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games"
            aria-label="Search games"
            className="w-full rounded-full border border-line bg-surface py-2.5 pr-4 pl-10 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Filter games">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                filter === item.id
                  ? "bg-ink text-canvas"
                  : "border border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Game grid */}
      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No games match your search.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {visible.map((game) => {
            const playable = isPlayable(game);
            return (
              <Link
                key={game.slug}
                href={`/games/${game.slug}`}
                className={`group relative flex flex-col items-center gap-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  playable ? "" : "opacity-75"
                }`}
              >
                <div className="relative w-full">
                  <GameIcon
                    slug={game.slug}
                    size="tile"
                    className="w-full shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-md"
                  />
                  {playable ? (
                    <span
                      className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-secondary ring-2 ring-white/80"
                      title="Playable"
                    />
                  ) : null}
                </div>
                <span className="font-display text-sm leading-tight font-bold text-ink">
                  {game.title}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
