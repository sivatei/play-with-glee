"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Ban,
  Check,
  Flag,
  MessageCircle,
  Search,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import type {
  FriendRequestItem,
  RecentlyPlayedItem,
  SocialPlayerSummary,
} from "@/types/social";

export function FriendsClient() {
  const [friends, setFriends] = useState<SocialPlayerSummary[]>([]);
  const [incoming, setIncoming] = useState<FriendRequestItem[]>([]);
  const [outgoing, setOutgoing] = useState<FriendRequestItem[]>([]);
  const [recent, setRecent] = useState<RecentlyPlayedItem[]>([]);
  const [blocked, setBlocked] = useState<SocialPlayerSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SocialPlayerSummary[]>([]);
  const [searching, setSearching] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSocial = useCallback(async () => {
    try {
      const res = await fetch("/api/friends", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        friends: SocialPlayerSummary[];
        incomingRequests: FriendRequestItem[];
        outgoingRequests: FriendRequestItem[];
        recentlyPlayedWith: RecentlyPlayedItem[];
        blockedUsers: SocialPlayerSummary[];
      };
      setFriends(data.friends ?? []);
      setIncoming(data.incomingRequests ?? []);
      setOutgoing(data.outgoingRequests ?? []);
      setRecent(data.recentlyPlayedWith ?? []);
      setBlocked(data.blockedUsers ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSocial();
  }, [loadSocial]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as { results?: SocialPlayerSummary[] };
      setSearchResults(data.results ?? []);
    } finally {
      setSearching(false);
    }
  }

  async function sendRequest(targetUserId: string) {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/friends/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not send request.");
      return;
    }
    setFeedback("Friend request sent!");
    setSearchResults((prev) => prev.filter((u) => u.userId !== targetUserId));
    await loadSocial();
  }

  async function respondRequest(
    friendshipId: string,
    action: "accept" | "reject" | "cancel",
  ) {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/friends/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ friendshipId, action }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not update request.");
      return;
    }
    await loadSocial();
  }

  async function removeFriend(friendId: string) {
    setError(null);
    await fetch(`/api/friends/${friendId}`, { method: "DELETE" });
    setFeedback("Friend removed.");
    await loadSocial();
  }

  async function blockUser(targetUserId: string) {
    setError(null);
    await fetch("/api/safety/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    setFeedback("Player blocked.");
    await loadSocial();
  }

  async function unblockUser(targetUserId: string) {
    setError(null);
    await fetch("/api/safety/block", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    setFeedback("Player unblocked.");
    await loadSocial();
  }

  async function reportUser(targetUserId: string, username: string) {
    setError(null);
    const res = await fetch("/api/safety/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportedUserId: targetUserId,
        context: "friends",
        reason: "Inappropriate behavior",
        details: `Reported ${username} from Friends view.`,
      }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    if (res.ok) {
      setFeedback(data.message ?? "Report submitted.");
    } else {
      setError(data.error ?? "Could not submit report.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Friends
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

      {/* Search Players */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-extrabold text-ink">
          Find Players
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username or Player ID (e.g. PWG-123456)..."
              className="w-full rounded-full border border-line bg-canvas py-2.5 pr-4 pl-10 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" disabled={searching}>
            {searching ? "Searching..." : "Search"}
          </Button>
        </form>

        {searchResults.length > 0 ? (
          <div className="grid gap-3 pt-2 lg:grid-cols-2">
            {searchResults.map((player) => (
              <div
                key={player.userId}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <Link
                  href={`/players/${player.playerId}`}
                  className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                >
                  <PlayerAvatar avatarId={player.avatarId} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-extrabold text-ink hover:underline">
                      {player.username}
                    </p>
                    <p className="font-mono text-xs text-muted">
                      {player.playerId}
                    </p>
                  </div>
                </Link>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full shrink-0 sm:w-auto"
                  onClick={() => sendRequest(player.userId)}
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </Button>
              </div>
            ))}
          </div>
        ) : null}
      </Card>

      {/* Incoming & Outgoing Requests */}
      {incoming.length > 0 || outgoing.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-display text-lg font-extrabold text-ink">
              Incoming Requests ({incoming.length})
            </h2>
            {incoming.length === 0 ? (
              <p className="text-sm text-muted">No incoming requests.</p>
            ) : (
              <div className="space-y-3">
                {incoming.map((req) => (
                  <div
                    key={req.friendshipId}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <Link
                      href={`/players/${req.user.playerId}`}
                      className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                    >
                      <PlayerAvatar avatarId={req.user.avatarId} size="md" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-extrabold text-ink hover:underline">
                          {req.user.username}
                        </p>
                        <p className="font-mono text-xs text-muted">
                          {req.user.playerId}
                        </p>
                      </div>
                    </Link>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1 sm:flex-initial"
                        onClick={() =>
                          respondRequest(req.friendshipId, "accept")
                        }
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Accept
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label="Decline request"
                        onClick={() =>
                          respondRequest(req.friendshipId, "reject")
                        }
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg font-extrabold text-ink">
              Outgoing Requests ({outgoing.length})
            </h2>
            {outgoing.length === 0 ? (
              <p className="text-sm text-muted">No pending sent requests.</p>
            ) : (
              <div className="space-y-3">
                {outgoing.map((req) => (
                  <div
                    key={req.friendshipId}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <Link
                      href={`/players/${req.user.playerId}`}
                      className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                    >
                      <PlayerAvatar avatarId={req.user.avatarId} size="md" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-extrabold text-ink hover:underline">
                          {req.user.username}
                        </p>
                        <p className="font-mono text-xs text-muted">
                          {req.user.playerId}
                        </p>
                      </div>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full shrink-0 sm:w-auto"
                      onClick={() =>
                        respondRequest(req.friendshipId, "cancel")
                      }
                    >
                      Cancel
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {/* Friends List */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-ink">
            Your Friends ({friends.length})
          </h2>
          <Button href="/rooms" variant="outline" size="sm">
            Create Room to Invite
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading friends...</p>
        ) : friends.length === 0 ? (
          <p className="text-sm text-muted">
            No friends added yet. Search by username or Player ID above, or add
            someone from Recently Played With below!
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {friends.map((friend) => (
              <div
                key={friend.userId}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface-soft/60 p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/players/${friend.playerId}`}
                  className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                >
                  <PlayerAvatar avatarId={friend.avatarId} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-display text-base font-extrabold text-ink hover:underline">
                        {friend.username}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          friend.presence === "Online"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : friend.presence === "In-Game"
                              ? "text-secondary"
                              : "text-muted/65"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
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
                    </div>
                    <p className="font-mono text-xs text-muted">
                      {friend.playerId}
                    </p>
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <Link
                      href={`/messages?with=${friend.userId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/40"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Message
                    </Link>
                    <button
                      type="button"
                      title="Remove friend"
                      onClick={() => removeFriend(friend.userId)}
                      className="rounded-full border border-line bg-surface p-1.5 text-muted hover:text-primary"
                    >
                      <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      title="Block player"
                      onClick={() => blockUser(friend.userId)}
                      className="rounded-full border border-line bg-surface p-1.5 text-muted hover:text-primary"
                    >
                      <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      title="Report player"
                      onClick={() => reportUser(friend.userId, friend.username)}
                      className="rounded-full border border-line bg-surface p-1.5 text-muted hover:text-amber"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recently Played With */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-extrabold text-ink">
          Recently Played With
        </h2>
        {recent.length === 0 ? (
          <p className="text-sm text-muted">
            Play a multiplayer match in Private Rooms or Matchmaking to see
            recent opponents here.
          </p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {recent.map((item) => (
              <div
                key={item.user.userId}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <Link
                  href={`/players/${item.user.playerId}`}
                  className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                >
                  <PlayerAvatar avatarId={item.user.avatarId} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-extrabold text-ink hover:underline">
                      {item.user.username}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {item.lastGameSlug} · {item.user.playerId}
                    </p>
                  </div>
                </Link>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => sendRequest(item.user.userId)}
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add
                  </Button>
                  <button
                    type="button"
                    title="Block player"
                    onClick={() => blockUser(item.user.userId)}
                    className="rounded-full border border-line bg-surface p-1.5 text-muted hover:text-primary"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Blocked Users */}
      {blocked.length > 0 ? (
        <Card className="space-y-3">
          <h2 className="font-display text-base font-extrabold text-ink">
            Blocked Players ({blocked.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {blocked.map((b) => (
              <div
                key={b.userId}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-soft px-3 py-1.5 text-xs"
              >
                <span className="font-semibold text-ink">{b.username}</span>
                <button
                  type="button"
                  onClick={() => unblockUser(b.userId)}
                  className="font-bold text-primary hover:underline"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
