"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CopyPlayerIdButton({ playerId }: { playerId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(playerId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Click to copy Player ID"
      aria-label={`Copy Player ID ${playerId}`}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line border-l-[3px] border-l-primary bg-surface-soft/80 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-ink transition-transform hover:opacity-90 active:scale-95"
    >
      {playerId}
      {copied ? (
        <Check className="h-3 w-3 text-secondary" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
      )}
    </button>
  );
}

export function PlayerProfileActions({
  targetUserId,
  isFriend,
  isPending,
}: {
  targetUserId: string;
  isFriend: boolean;
  isPending: boolean;
}) {
  const [sent, setSent] = useState(isPending);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleAddFriend() {
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (res.ok) {
        setSent(true);
        setFeedback(data.message ?? "Friend request sent!");
      } else {
        setFeedback(data.error ?? "Could not send friend request.");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isFriend ? (
        <Button href={`/messages?with=${targetUserId}`} variant="primary" size="sm">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Message
        </Button>
      ) : (
        <Button
          type="button"
          variant={sent ? "outline" : "secondary"}
          size="sm"
          disabled={sent || sending}
          onClick={handleAddFriend}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
          {sent ? "Request Pending" : sending ? "Sending..." : "Add Friend"}
        </Button>
      )}
      {feedback ? (
        <span className="text-xs font-medium text-muted">{feedback}</span>
      ) : null}
    </div>
  );
}
