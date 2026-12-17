"use client";

import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { SocialPlayerSummary } from "@/types/social";

export function InviteFriendBar({ roomCode }: { roomCode: string }) {
  const [friends, setFriends] = useState<SocialPlayerSummary[]>([]);
  const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/friends", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { friends?: SocialPlayerSummary[] };
        if (!cancelled) {
          setFriends(data.friends ?? []);
        }
      } catch {
        // Ignore
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (friends.length === 0) {
    return null;
  }

  async function handleInvite(friendUserId: string, username: string) {
    setStatus(null);
    const res = await fetch(`/api/rooms/${roomCode}/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ friendUserId }),
    });
    if (res.ok) {
      setInvitedIds((prev) => new Set(prev).add(friendUserId));
      setStatus(`Invited ${username}! They can join from Notifications.`);
    } else {
      const data = (await res.json()) as { error?: string };
      setStatus(data.error ?? "Could not send invite.");
    }
  }

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-extrabold text-ink">
          Invite a Friend
        </h2>
        {status ? (
          <span className="text-xs font-semibold text-secondary">{status}</span>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {friends.map((friend) => {
          const alreadyInvited = invitedIds.has(friend.userId);
          return (
            <div
              key={friend.userId}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-soft/70 py-1 pr-1.5 pl-3 text-xs"
            >
              <span className="font-semibold text-ink">{friend.username}</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                  friend.presence === "Online"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : friend.presence === "In-Game"
                      ? "text-secondary"
                      : "text-muted/65"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    friend.presence === "Online"
                      ? "bg-emerald-500"
                      : friend.presence === "In-Game"
                        ? "bg-secondary"
                        : "bg-muted/45"
                  }`}
                  aria-hidden="true"
                />
                {friend.presence}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={alreadyInvited}
                onClick={() => handleInvite(friend.userId, friend.username)}
                className="px-2.5 py-1 text-[11px]"
              >
                <UserPlus className="h-3 w-3" aria-hidden="true" />
                {alreadyInvited ? "Invited" : "Invite"}
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
