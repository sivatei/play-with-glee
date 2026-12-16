"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, KeyRound, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function RoomsHubClient() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleCreateRoom() {
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: "connect-four" }),
      });
      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !data.code) {
        setError(data.error ?? "Could not create room.");
        return;
      }
      router.push(`/rooms/${data.code}`);
    } catch {
      setError("Network error while creating room.");
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = roomCode.trim().toUpperCase();
    if (!cleaned) return;

    setError(null);
    setJoining(true);
    try {
      const res = await fetch(`/api/rooms/${cleaned}/join`, {
        method: "POST",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not join that room.");
        return;
      }
      router.push(`/rooms/${cleaned}`);
    } catch {
      setError("Network error while joining room.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Private Rooms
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

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <Badge tone="secondary">Host a Match</Badge>
            <h2 className="font-display text-2xl font-extrabold text-ink">
              Create a Private Room
            </h2>
            <p className="text-sm text-muted">
              Generates a unique 6-character code and shareable URL for a 1v1{" "}
              <strong>Connect Four</strong> match.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={creating}
            onClick={handleCreateRoom}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {creating ? "Creating Room..." : "Create Connect Four Room"}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <Badge tone="indigo">Join a Friend</Badge>
            <h2 className="font-display text-2xl font-extrabold text-ink">
              Join by Room Code
            </h2>
            <p className="text-sm text-muted">
              Enter the 6-character code shared by the room host.
            </p>
          </div>

          <form onSubmit={handleJoinRoom} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                required
                maxLength={8}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="e.g. GLEE42"
                aria-label="Room code"
                className="w-full rounded-full border border-line bg-canvas py-2.5 pr-4 pl-10 font-mono text-sm font-bold uppercase text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <Button type="submit" variant="secondary" disabled={joining}>
              {joining ? "Joining..." : "Join"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
