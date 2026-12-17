"use client";

import { useEffect, useState } from "react";
import { Ban, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

interface BlockedPlayer {
  userId: string;
  playerId: string;
  username: string;
  avatarId: string;
  blockedAt: string;
}

export function BlockManagementCard() {
  const [blocked, setBlocked] = useState<BlockedPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/safety/block", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { blocked?: BlockedPlayer[] };
        if (!cancelled) {
          setBlocked(data.blocked ?? []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleUnblock(player: BlockedPlayer) {
    setBusyId(player.userId);
    setFeedback(null);
    try {
      const res = await fetch("/api/safety/block", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: player.userId }),
      });
      if (res.ok) {
        setBlocked((prev) => prev.filter((p) => p.userId !== player.userId));
        setFeedback(`Unblocked ${player.username}.`);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ban className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink">
            Block Management
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted">
          {blocked.length} blocked
        </span>
      </div>

      <p className="text-sm text-muted">
        Blocked players cannot send you friend requests or private messages.
      </p>

      {feedback ? (
        <p className="rounded-2xl border border-secondary/35 bg-secondary/10 px-3.5 py-2 text-xs font-medium text-secondary">
          {feedback}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">Loading blocked players...</p>
      ) : blocked.length === 0 ? (
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-soft/50 px-4 py-3 text-sm text-muted">
          <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
          You haven&apos;t blocked any players.
        </div>
      ) : (
        <div className="space-y-2.5">
          {blocked.map((player) => (
            <div
              key={player.userId}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-soft/50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <PlayerAvatar avatarId={player.avatarId} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-extrabold text-ink">
                    {player.username}
                  </p>
                  <p className="font-mono text-xs text-muted">
                    {player.playerId}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyId === player.userId}
                onClick={() => handleUnblock(player)}
              >
                {busyId === player.userId ? "Unblocking..." : "Unblock"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
