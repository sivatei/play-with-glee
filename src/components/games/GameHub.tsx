"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { KeyRound, Plus, Search } from "lucide-react";
import { GameIcon } from "@/components/games/GameIcon";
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
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [joinOpen, setJoinOpen] = useState(false);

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

      {/* Host / Join */}
      <div className="space-y-3 sm:max-w-md">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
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
        </div>

        {joinOpen ? <JoinRoomForm /> : null}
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
