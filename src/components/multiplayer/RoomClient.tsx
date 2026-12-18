"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  LogOut,
  Play,
  RotateCcw,
  Smile,
} from "lucide-react";
import { GameIcon } from "@/components/games/GameIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  CAT_EMOJIS,
  CatEmoji,
  RichChatText,
} from "@/components/ui/CatEmoji";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import {
  GAMES_CATALOG,
  getGameBySlug,
  isPlayable,
} from "@/lib/games-catalog";
import { COLS, getAvailableRow } from "@/lib/games/connect-four";
import { QUICK_REACTIONS, type RoomSnapshot } from "@/types/multiplayer";
import { InviteFriendBar } from "./InviteFriendBar";

interface RoomClientProps {
  code: string;
  currentUserId: string;
  initialRoom: RoomSnapshot | null;
}

export function RoomClient({
  code,
  currentUserId,
  initialRoom,
}: RoomClientProps) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomSnapshot | null>(initialRoom);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const me = useMemo(
    () => room?.players.find((p) => p.userId === currentUserId) ?? null,
    [currentUserId, room],
  );
  const opponent = useMemo(
    () => room?.players.find((p) => p.userId !== currentUserId) ?? null,
    [currentUserId, room],
  );
  const isSpectator =
    room !== null &&
    me === null &&
    (room.status === "playing" || room.status === "finished");

  // Auto-join only if arriving via invite link to an open lobby slot
  useEffect(() => {
    if (
      !room ||
      me ||
      room.status !== "lobby" ||
      room.players.length >= room.maxPlayers
    ) {
      return;
    }
    let cancelled = false;
    async function autoJoin() {
      try {
        const res = await fetch(`/api/rooms/${code}/join`, { method: "POST" });
        const data = (await res.json()) as {
          room?: RoomSnapshot;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.room) {
          setError(data.error ?? "Could not join this room.");
        } else {
          setRoom(data.room);
        }
      } catch {
        if (!cancelled) setError("Network error while joining room.");
      }
    }
    void autoJoin();
    return () => {
      cancelled = true;
    };
  }, [code, me, room]);

  // Real-time 1s polling + heartbeat
  useEffect(() => {
    if (!room || room.status === "closed") return;

    const poller = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { room?: RoomSnapshot };
        if (data.room) {
          setRoom(data.room);
        }
      } catch {
        // Ignore transient network hiccups; next tick retries
      }
    }, 1000);

    return () => window.clearInterval(poller);
  }, [code, room?.status, room]);

  const callRoomAction = useCallback(
    async (endpoint: string, body?: Record<string, unknown>) => {
      setError(null);
      setBusyAction(true);
      try {
        const res = await fetch(`/api/rooms/${code}/${endpoint}`, {
          method: "POST",
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = (await res.json()) as {
          room?: RoomSnapshot;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "Action failed.");
          return null;
        }
        if (data.room) {
          setRoom(data.room);
        }
        return data;
      } catch {
        setError("Network error.");
        return null;
      } finally {
        setBusyAction(false);
      }
    },
    [code],
  );

  async function handleCopyInvite() {
    const inviteUrl = `${window.location.origin}/rooms/${code}`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleCopyCode() {
    await navigator.clipboard.writeText(code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleLeave() {
    await callRoomAction("leave");
    router.push("/rooms");
    router.refresh();
  }

  async function updateLobbySettings(patch: {
    gameSlug?: string;
    maxPlayers?: number;
  }) {
    setError(null);
    setBusyAction(true);
    try {
      const res = await fetch(`/api/rooms/${code}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        room?: RoomSnapshot;
        error?: string;
      };
      if (!res.ok || !data.room) {
        setError(data.error ?? "Could not update lobby settings.");
        return;
      }
      setRoom(data.room);
    } catch {
      setError("Network error while updating lobby settings.");
    } finally {
      setBusyAction(false);
    }
  }

  if (!room || room.status === "closed") {
    return (
      <Card className="mx-auto max-w-lg space-y-4">
        <Badge tone="primary">Room Unavailable</Badge>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Room {code} Not Found or Closed
        </h1>
        <p className="text-sm text-muted">
          {error ?? "This room has ended or does not exist."}
        </p>
        <Button href="/rooms" variant="primary">
          Back to Private Rooms
        </Button>
      </Card>
    );
  }

  const isHost = room.hostUserId === currentUserId;
  const multiplayerGames = GAMES_CATALOG.filter((g) =>
    g.modes.some((m) => m !== "Solo"),
  );
  const selectedGame = getGameBySlug(room.gameSlug);
  const selectedGamePlayable = selectedGame ? isPlayable(selectedGame) : true;
  const supportsGroup = selectedGame?.modes.includes("Multiplayer") ?? false;
  const playerCountOptions = supportsGroup ? [2, 3, 4, 6, 8] : [2];
  const canHostStart =
    isHost &&
    room.status === "lobby" &&
    selectedGamePlayable &&
    room.players.length >= 2 &&
    room.players.every((p) => p.userId === currentUserId || p.isReady);

  const winningKeySet = new Set<string>();
  if (room.state.winResult) {
    for (const [r, c] of room.state.winResult.line) {
      winningKeySet.add(`${r}-${c}`);
    }
  }

  const isMyTurn =
    room.status === "playing" &&
    me !== null &&
    room.state.currentPlayer === me.seat;

  return (
    <div className="space-y-6">
      {/* Top Room Header */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">
                {room.roomType === "matchmaking"
                  ? "Public Matchmaking"
                  : "Private Room"}
              </Badge>
              <Badge tone="indigo">
                {selectedGame?.title ?? "Connect Four"}
              </Badge>
              {isSpectator ? (
                <Badge tone="indigo">Spectating Live</Badge>
              ) : null}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              {room.status === "lobby"
                ? "Game Lobby"
                : room.status === "playing"
                  ? "Live Match"
                  : "Match Finished"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy room code"
              className="inline-flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 border-primary/40 bg-primary/10 px-4 py-2 transition-colors hover:border-primary sm:w-auto sm:justify-start"
            >
              <span className="text-[11px] font-bold tracking-wider text-muted uppercase">
                Room Code
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="font-mono text-xl font-extrabold tracking-widest text-primary">
                  {room.code}
                </span>
                {copiedCode ? (
                  <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 text-primary" aria-hidden="true" />
                )}
              </span>
            </button>

            {room.roomType === "private" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyInvite}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
                    Copied Link
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Invite Link
                  </>
                )}
              </Button>
            ) : null}

            {isSpectator ? (
              <Button href="/events" variant="ghost" size="sm">
                Exit Spectator
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busyAction}
                onClick={handleLeave}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {room.status === "playing" ? "Leave / Forfeit" : "Leave Room"}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium text-primary"
        >
          {error}
        </p>
      ) : null}

      {/* Disconnect Grace Warning */}
      {room.status === "playing" && opponent && !opponent.connected ? (
        <div className="flex items-center gap-3 rounded-2xl border border-amber/40 bg-amber/15 px-4 py-3 text-sm text-ink">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber" aria-hidden="true" />
          <span>
            <strong>{opponent.username}</strong> appears disconnected. Waiting
            for reconnect ({Math.max(0, 45 - opponent.secondsSinceSeen)}s left
            before auto-forfeit).
          </span>
        </div>
      ) : null}

      {/* Player Roster */}
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: room.maxPlayers }, (_, idx) => idx + 1).map(
          (seatNum) => {
          const player = room.players.find((p) => p.seat === seatNum) ?? null;
          if (!player) {
            return (
              <Card
                key={seatNum}
                className="flex items-center justify-between border-dashed bg-surface-soft/40 p-4"
              >
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-muted">
                    Seat {seatNum} · Waiting for player...
                  </p>
                  <p className="text-xs text-muted">
                    Share room code{" "}
                    <span className="rounded-md bg-primary/12 px-1.5 py-0.5 font-mono text-sm font-extrabold tracking-wider text-primary">
                      {room.code}
                    </span>{" "}
                    or the invite link.
                  </p>
                </div>
              </Card>
            );
          }

          const isSeatHost = room.hostUserId === player.userId;
          const isTurn =
            room.status === "playing" &&
            room.state.currentPlayer === player.seat;

          return (
            <Card
              key={player.userId}
              className={`p-4 ${
                isTurn ? "border-primary ring-2 ring-primary/20" : ""
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href={`/players/${player.playerId}`}
                  className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                >
                  <PlayerAvatar avatarId={player.avatarId} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-display text-base font-extrabold text-ink hover:underline">
                        {player.username}
                      </span>
                      {player.userId === currentUserId ? (
                        <Badge tone="neutral">You</Badge>
                      ) : null}
                      {isSeatHost ? (
                        <Badge tone="amber">
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          Host
                        </Badge>
                      ) : null}
                    </div>
                    <p className="truncate text-xs text-muted">
                      {player.playerId} · Seat {player.seat} (
                      {player.seat === 1 ? "Coral" : "Teal"})
                    </p>
                  </div>
                </Link>

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line/60 pt-2.5 sm:flex-col sm:items-end sm:gap-1 sm:border-t-0 sm:pt-0">
                  {room.status === "finished" ? (
                    room.state.isDraw ? (
                      <span className="inline-flex items-center rounded-full bg-amber/15 px-3 py-0.5 text-xs font-extrabold text-amber">
                        Draw
                      </span>
                    ) : room.players.length <= 2 ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-extrabold ${
                          room.state.winnerUserId === player.userId
                            ? "bg-emerald-500 text-white"
                            : "bg-surface-soft text-muted"
                        }`}
                      >
                        {room.state.winnerUserId === player.userId
                          ? "Win"
                          : "Lose"}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-extrabold ${
                          room.state.winnerUserId === player.userId
                            ? "bg-amber-500 text-white"
                            : player.seat === 2
                              ? "bg-slate-400 text-white"
                              : "bg-orange-600 text-white"
                        }`}
                      >
                        #{room.state.winnerUserId === player.userId ? 1 : player.seat}
                      </span>
                    )
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        player.connected
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted/65"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          player.connected ? "bg-emerald-500" : "bg-muted/45"
                        }`}
                        aria-hidden="true"
                      />
                      {player.connected ? "Online" : "Offline"}
                    </span>
                  )}
                  {room.status === "lobby" ? (
                    <span
                      className={`text-xs font-bold ${
                        player.isReady || isSeatHost
                          ? "text-secondary"
                          : "text-muted"
                      }`}
                    >
                      {isSeatHost
                        ? "Host"
                        : player.isReady
                          ? "Ready"
                          : "Not Ready"}
                    </span>
                  ) : null}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Lobby Controls */}
      {room.status === "lobby" && me ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <GameIcon slug={room.gameSlug} size="sm" />
              <div className="space-y-0.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Waiting in Lobby
                </h2>
                <p className="text-sm text-muted">
                  {!selectedGamePlayable
                    ? `${selectedGame?.title ?? "This game"} is coming soon — select Connect Four to start.`
                    : room.players.length < 2
                      ? "Invite a friend with the room code or link above."
                      : isHost
                        ? canHostStart
                          ? "Both players are ready — start the match!"
                          : "Waiting for the other player to mark Ready."
                        : me.isReady
                          ? "You are Ready! Waiting for host to start."
                          : "Click Ready when you are set to play."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isHost && room.roomType === "private" ? (
                <>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="lobby-game-select"
                      className="text-xs font-semibold text-muted"
                    >
                      Game
                    </label>
                    <select
                      id="lobby-game-select"
                      value={room.gameSlug}
                      disabled={busyAction}
                      onChange={(e) =>
                        void updateLobbySettings({ gameSlug: e.target.value })
                      }
                      className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-primary sm:text-sm"
                    >
                      {multiplayerGames.map((g) => (
                        <option key={g.slug} value={g.slug}>
                          {isPlayable(g) ? g.title : `${g.title} (Coming soon)`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="lobby-players-select"
                      className="text-xs font-semibold text-muted"
                    >
                      Players
                    </label>
                    <select
                      id="lobby-players-select"
                      value={supportsGroup ? room.maxPlayers : 2}
                      disabled={busyAction || !supportsGroup}
                      title={
                        supportsGroup
                          ? "Select max players"
                          : "This game is 2 players only"
                      }
                      onChange={(e) =>
                        void updateLobbySettings({
                          maxPlayers: Number(e.target.value),
                        })
                      }
                      className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-muted disabled:opacity-70 sm:text-sm"
                    >
                      {playerCountOptions.map((count) => (
                        <option
                          key={count}
                          value={count}
                          disabled={count < room.players.length}
                        >
                          {count} Players
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : null}

              {!isHost ? (
                <Button
                  type="button"
                  variant={me.isReady ? "outline" : "secondary"}
                  disabled={busyAction}
                  onClick={() => callRoomAction("ready")}
                >
                  {me.isReady ? "Unready" : "Ready Up"}
                </Button>
              ) : null}

              {isHost ? (
                <Button
                  type="button"
                  variant="primary"
                  disabled={!canHostStart || busyAction}
                  onClick={() => callRoomAction("start")}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Start Match
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {room.roomType === "private" &&
      room.status === "lobby" &&
      room.players.length < room.maxPlayers &&
      me ? (
        <InviteFriendBar roomCode={room.code} />
      ) : null}

      {/* Live Game & Finished Board */}
      {(room.status === "playing" || room.status === "finished") &&
      (me || isSpectator) ? (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="space-y-5 lg:col-span-8">
            {room.status === "finished" ? (
              <div className="rounded-2xl border border-primary/35 bg-surface-soft/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-display text-sm font-extrabold ${
                      room.state.isDraw
                        ? "bg-amber/20 text-amber"
                        : isSpectator
                          ? "bg-indigo/15 text-indigo"
                          : room.state.winnerUserId === currentUserId
                            ? "bg-emerald-500 text-white"
                            : "bg-surface text-muted border border-line"
                    }`}
                  >
                    {room.state.isDraw
                      ? "Draw Game"
                      : isSpectator
                        ? `#1 ${
                            room.players.find(
                              (p) => p.userId === room.state.winnerUserId,
                            )?.username ?? "Winner"
                          } Won`
                        : room.state.winnerUserId === currentUserId
                          ? "You Win!"
                          : "You Lose"}
                  </span>
                  <span className="text-xs font-semibold text-muted">
                    Total Moves: {room.state.movesCount}
                  </span>
                </div>
                {room.state.forfeitReason ? (
                  <p className="text-sm text-muted">
                    {room.state.forfeitReason}
                  </p>
                ) : null}
                {!isSpectator ? (
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={busyAction}
                      onClick={() => callRoomAction("rematch")}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Play Rematch
                    </Button>
                    <Button href="/profile" variant="outline" size="sm">
                      View Profile Stats
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-extrabold text-ink">
                  {isSpectator
                    ? `Turn: Seat ${room.state.currentPlayer} (${
                        room.players.find(
                          (p) => p.seat === room.state.currentPlayer,
                        )?.username ?? "Player"
                      })`
                    : isMyTurn
                      ? `Your Turn (${me?.seat === 1 ? "Coral" : "Teal"})`
                      : `Waiting for ${opponent?.username ?? "Opponent"}...`}
                </p>
                <span className="text-xs font-semibold text-muted">
                  Moves: {room.state.movesCount}
                </span>
              </div>
            )}

            <div className="mx-auto max-w-lg space-y-2">
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                {Array.from({ length: COLS }, (_, col) => {
                  const open = getAvailableRow(room.state.board, col) !== -1;
                  const disabled = !isMyTurn || !open || busyAction;
                  return (
                    <button
                      key={col}
                      type="button"
                      disabled={disabled}
                      onClick={() => callRoomAction("move", { col })}
                      aria-label={`Drop disc in column ${col + 1}`}
                      className="rounded-full border border-line bg-surface-soft py-1.5 text-xs font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-primary/50 disabled:opacity-40"
                    >
                      ↓ {col + 1}
                    </button>
                  );
                })}
              </div>

              <div
                role="grid"
                aria-label="Live Connect Four board"
                className="grid grid-cols-7 gap-1.5 rounded-3xl border border-line bg-indigo/15 p-2.5 sm:gap-2.5 sm:p-4"
              >
                {room.state.board.map((row, r) =>
                  row.map((cell, c) => {
                    const isWinning = winningKeySet.has(`${r}-${c}`);
                    const canClick =
                      isMyTurn &&
                      !busyAction &&
                      getAvailableRow(room.state.board, c) !== -1;

                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        disabled={!canClick}
                        onClick={() => callRoomAction("move", { col: c })}
                        aria-label={`Row ${r + 1} Column ${c + 1}`}
                        className={`aspect-square rounded-full border transition-all ${
                          cell === 1
                            ? "border-primary bg-primary shadow-sm"
                            : cell === 2
                              ? "border-secondary bg-secondary shadow-sm"
                              : "border-line bg-canvas hover:border-primary/40"
                        } ${
                          isWinning
                            ? "ring-4 ring-amber ring-offset-2 ring-offset-canvas scale-105"
                            : ""
                        }`}
                      />
                    );
                  }),
                )}
              </div>
            </div>
          </Card>

          {/* Quick Reactions Panel (Safe Public/Room Communication) */}
          <Card className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2">
              <Smile className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold text-ink">
                Quick Reactions
              </h2>
            </div>

            {!isSpectator ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {QUICK_REACTIONS.map((reaction) => (
                    <button
                      key={reaction}
                      type="button"
                      disabled={busyAction}
                      onClick={() => callRoomAction("react", { reaction })}
                      className="rounded-full border border-line bg-surface-soft/80 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
                    >
                      {reaction}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CAT_EMOJIS.map((emoji) => (
                    <button
                      key={emoji.id}
                      type="button"
                      title={emoji.label}
                      aria-label={emoji.label}
                      disabled={busyAction}
                      onClick={() =>
                        callRoomAction("react", { reaction: emoji.token })
                      }
                      className="rounded-xl border border-line bg-surface-soft/80 p-1 transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
                    >
                      <CatEmoji id={emoji.id} size="sm" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">
                Spectators can watch live reactions in read-only mode.
              </p>
            )}

            <div className="space-y-2 border-t border-line pt-3">
              <p className="text-xs font-bold tracking-wider text-muted uppercase">
                Recent Reactions
              </p>
              {room.state.reactions.length === 0 ? (
                <p className="text-xs text-muted">
                  No reactions yet — say hello!
                </p>
              ) : (
                <ul className="space-y-2">
                  {[...room.state.reactions].reverse().map((item) => (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-line bg-surface-soft/60 px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-ink">
                        {item.username}:{" "}
                      </span>
                      <span className="text-ink">
                        <RichChatText text={item.text} emojiSize="sm" />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {/* Lobby Quick Reactions */}
      {room.status === "lobby" && me ? (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Smile className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-base font-extrabold text-ink">
                Lobby Quick Reactions
              </h2>
            </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_REACTIONS.map((reaction) => (
                  <button
                    key={reaction}
                    type="button"
                    disabled={busyAction}
                    onClick={() => callRoomAction("react", { reaction })}
                    className="rounded-full border border-line bg-surface-soft/80 px-3 py-1 text-xs font-semibold text-ink hover:border-primary/50"
                  >
                    {reaction}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CAT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji.id}
                    type="button"
                    title={emoji.label}
                    aria-label={emoji.label}
                    disabled={busyAction}
                    onClick={() =>
                      callRoomAction("react", { reaction: emoji.token })
                    }
                    className="rounded-xl border border-line bg-surface-soft/80 p-1 transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
                  >
                    <CatEmoji id={emoji.id} size="sm" />
                  </button>
                ))}
              </div>
          </div>
          {room.state.reactions.length > 0 ? (
            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              {room.state.reactions.slice(-5).map((item) => (
                <Badge key={item.id} tone="neutral">
                  {item.username}: <RichChatText text={item.text} emojiSize="xs" />
                </Badge>
              ))}
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
