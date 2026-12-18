"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Ban, Flag, Send, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  CAT_EMOJIS,
  CatEmoji,
  RichChatText,
} from "@/components/ui/CatEmoji";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import type { ConversationSummary, DirectMessageItem } from "@/types/social";

function formatChatDateLabel(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfMsg = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfMsg.getTime()) / 86400000,
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatConversationTimestamp(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

interface MessagesClientProps {
  currentUserId: string;
  initialConversations: ConversationSummary[];
  initialSelectedFriendId: string | null;
  initialMessages: DirectMessageItem[];
}

function MessagesInner({
  currentUserId,
  initialConversations,
  initialSelectedFriendId,
  initialMessages,
}: MessagesClientProps) {
  const searchParams = useSearchParams();
  const initialWith = searchParams.get("with");

  const [conversations, setConversations] =
    useState<ConversationSummary[]>(initialConversations);
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(
    initialWith ?? initialSelectedFriendId,
  );
  const [messages, setMessages] = useState<DirectMessageItem[]>(initialMessages);
  const [loadingThread, setLoadingThread] = useState(false);
  const [draft, setDraft] = useState("");
  const [mutedIds, setMutedIds] = useState<Set<string>>(new Set());
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const skipFirstFetchRef = useRef(true);

  const loadMessages = useCallback(async (targetId: string | null) => {
    const url = targetId
      ? `/api/messages?with=${encodeURIComponent(targetId)}`
      : "/api/messages";
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      conversations: ConversationSummary[];
      messages: DirectMessageItem[];
    };
    setConversations(data.conversations ?? []);
    if (targetId) {
      setMessages(data.messages ?? []);
    } else if (!selectedFriendId && data.conversations?.length > 0) {
      setSelectedFriendId(data.conversations[0].friend.userId);
    }
  }, [selectedFriendId]);

  useEffect(() => {
    let cancelled = false;
    async function syncMessages() {
      const url = selectedFriendId
        ? `/api/messages?with=${encodeURIComponent(selectedFriendId)}`
        : "/api/messages";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok || cancelled) return;
      const data = (await res.json()) as {
        conversations: ConversationSummary[];
        messages: DirectMessageItem[];
      };
      if (cancelled) return;
      setConversations(data.conversations ?? []);
      if (selectedFriendId) {
        setMessages(data.messages ?? []);
      } else if (data.conversations?.length > 0) {
        setSelectedFriendId(data.conversations[0].friend.userId);
      }
    }

    if (skipFirstFetchRef.current) {
      skipFirstFetchRef.current = false;
    } else {
      void syncMessages();
    }
    const poller = window.setInterval(() => {
      void syncMessages();
    }, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(poller);
    };
  }, [selectedFriendId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedFriendId]);

  const activeConversation =
    conversations.find((c) => c.friend.userId === selectedFriendId) ?? null;
  const isMuted =
    activeConversation !== null &&
    mutedIds.has(activeConversation.friend.userId);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!selectedFriendId || !text) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();
    const optimisticMessage: DirectMessageItem = {
      id: tempId,
      senderId: currentUserId,
      recipientId: selectedFriendId,
      body: text,
      createdAt: nowIso,
      readAt: null,
    };

    setStatusNote(null);
    setDraft("");
    setMessages((prev) => [...prev, optimisticMessage]);
    setConversations((prev) =>
      prev.map((c) =>
        c.friend.userId === selectedFriendId
          ? { ...c, lastMessage: text, lastMessageAt: nowIso }
          : c,
      ),
    );

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: selectedFriendId,
          text,
        }),
      });

      const data = (await res.json()) as {
        message?: DirectMessageItem;
        error?: string;
      };

      if (res.ok && data.message) {
        const saved = data.message;
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? saved : m)),
        );
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setDraft(text);
        setStatusNote(data.error ?? "Could not send message.");
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(text);
      setStatusNote("Network error while sending message.");
    }
  }

  function toggleMute(friendId: string) {
    setMutedIds((prev) => {
      const next = new Set(prev);
      if (next.has(friendId)) {
        next.delete(friendId);
      } else {
        next.add(friendId);
      }
      return next;
    });
  }

  async function handleBlock(friendId: string) {
    await fetch("/api/safety/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: friendId }),
    });
    setSelectedFriendId(null);
    setMessages([]);
    setStatusNote("Player blocked.");
    await loadMessages(null);
  }

  async function handleReport(friendId: string, username: string) {
    const res = await fetch("/api/safety/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportedUserId: friendId,
        context: "direct_message",
        reason: "Inappropriate message",
        details: `Reported DM conversation with ${username}.`,
      }),
    });
    if (res.ok) {
      setStatusNote("Conversation reported for review.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Messages
        </h1>
      </div>

      {statusNote ? (
        <p className="rounded-2xl border border-amber/40 bg-amber/12 px-4 py-2.5 text-sm font-medium text-ink">
          {statusNote}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Conversations Sidebar */}
        <Card className="space-y-3 p-4 lg:col-span-4">
          <h2 className="font-display text-base font-extrabold text-ink">
            Friends
          </h2>
          {conversations.length === 0 ? (
            <div className="space-y-3 py-4 text-sm text-muted">
              <p>Add a friend first to start a private conversation.</p>
              <Button href="/friends" variant="outline" size="sm">
                Go to Friends
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => {
                const active = conv.friend.userId === selectedFriendId;
                return (
                  <button
                    key={conv.friend.userId}
                    type="button"
                    onClick={() => {
                      if (conv.friend.userId !== selectedFriendId) {
                        setLoadingThread(true);
                        setSelectedFriendId(conv.friend.userId);
                        void loadMessages(conv.friend.userId).finally(() =>
                          setLoadingThread(false),
                        );
                      }
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-line bg-surface-soft/50 hover:border-primary/40"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <PlayerAvatar avatarId={conv.friend.avatarId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-extrabold text-ink">
                          {conv.friend.username}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {conv.lastMessage ? (
                            <RichChatText text={conv.lastMessage} emojiSize="xs" />
                          ) : (
                            conv.friend.presence
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {conv.lastMessageAt ? (
                        <span className="text-[11px] font-medium text-muted">
                          {formatConversationTimestamp(conv.lastMessageAt)}
                        </span>
                      ) : null}
                      {conv.unreadCount > 0 ? (
                        <Badge tone="primary">{conv.unreadCount}</Badge>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Thread Pane */}
        <Card className="flex min-h-[26rem] flex-col justify-between gap-4 p-5 lg:col-span-8">
          {activeConversation ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <Link
                  href={`/players/${activeConversation.friend.playerId}`}
                  className="flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-85"
                >
                  <PlayerAvatar
                    avatarId={activeConversation.friend.avatarId}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-extrabold text-ink hover:underline">
                      {activeConversation.friend.username}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {activeConversation.friend.presence} ·{" "}
                      {activeConversation.friend.playerId}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleMute(activeConversation.friend.userId)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                      isMuted
                        ? "border-amber bg-amber/15 text-amber"
                        : "border-line text-muted hover:text-ink"
                    }`}
                  >
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    {isMuted ? "Muted" : "Mute"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleReport(
                        activeConversation.friend.userId,
                        activeConversation.friend.username,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted hover:text-amber"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    Report
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlock(activeConversation.friend.userId)}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted hover:text-primary"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Block
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto py-2 max-h-80">
                {loadingThread ? (
                  <p className="text-center text-sm text-muted py-10">
                    Loading messages...
                  </p>
                ) : isMuted ? (
                  <p className="text-center text-sm text-muted py-10">
                    Messages from {activeConversation.friend.username} are
                    muted locally.
                  </p>
                ) : messages.length === 0 ? (
                  <p className="text-center text-sm text-muted py-10">
                    No messages yet — say hello!
                  </p>
                ) : (
                  messages.map((msg, idx) => {
                    const isMine = msg.senderId === currentUserId;
                    const isPending = msg.id.startsWith("temp-");
                    const dateKey = new Date(msg.createdAt).toDateString();
                    const prevDateKey =
                      idx > 0
                        ? new Date(messages[idx - 1].createdAt).toDateString()
                        : null;
                    const showDateDivider = dateKey !== prevDateKey;

                    return (
                      <div key={msg.id} className="space-y-2.5">
                        {showDateDivider ? (
                          <div className="flex justify-center py-1">
                            <span className="rounded-full border border-line bg-surface-soft/80 px-3 py-0.5 text-[11px] font-semibold text-muted">
                              {formatChatDateLabel(msg.createdAt)}
                            </span>
                          </div>
                        ) : null}
                        <div
                          className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`flex max-w-[80%] flex-wrap items-end gap-x-2 gap-y-0.5 rounded-2xl px-3.5 py-2 text-sm transition-opacity ${
                              isMine
                                ? "bg-primary text-white"
                                : "border border-line bg-surface-soft text-ink"
                            } ${isPending ? "opacity-75" : ""}`}
                          >
                            <RichChatText text={msg.body} />
                            <span
                              className={`ml-auto shrink-0 text-[10px] leading-none ${
                                isMine ? "text-white/75" : "text-muted"
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: false,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className="space-y-2 border-t border-line pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {CAT_EMOJIS.map((emoji) => (
                    <button
                      key={emoji.id}
                      type="button"
                      title={emoji.label}
                      aria-label={emoji.label}
                      onClick={() =>
                        setDraft((prev) => `${prev}${emoji.token}`)
                      }
                      className="rounded-xl border border-line bg-surface-soft/70 p-1.5 transition hover:border-primary/40 hover:bg-primary/10"
                    >
                      <CatEmoji id={emoji.id} size="sm" />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={500}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activeConversation.friend.username}...`}
                    className="flex-1 rounded-full border border-line bg-canvas px-4 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted">
              Select a friend on the left to open your conversation.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export function MessagesClient(props: MessagesClientProps) {
  return (
    <Suspense fallback={<Card>Loading messages...</Card>}>
      <MessagesInner {...props} />
    </Suspense>
  );
}
