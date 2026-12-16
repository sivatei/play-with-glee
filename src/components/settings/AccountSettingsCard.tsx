"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, MailWarning } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { PublicUser } from "@/types/auth";

export function AccountSettingsCard({ user }: { user: PublicUser }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  async function handleResend() {
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        devVerificationUrl?: string | null;
      };
      setMessage(data.message ?? data.error ?? "Updated.");
      setDevUrl(data.devVerificationUrl ?? null);
    } catch {
      setMessage("Could not send verification link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-ink">
          Account &amp; Verification
        </h2>
        {user.emailVerified ? (
          <Badge tone="secondary">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Email Verified
          </Badge>
        ) : (
          <Badge tone="amber">
            <MailWarning className="h-3.5 w-3.5" aria-hidden="true" />
            Verification Pending
          </Badge>
        )}
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-surface-soft/60 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted">Permanent Player ID</p>
          <p className="font-mono font-bold text-primary">{user.playerId}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Email Address</p>
          <p className="font-semibold text-ink">{user.email}</p>
        </div>
      </div>

      {!user.emailVerified ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResend}
            disabled={sending}
          >
            {sending ? "Sending..." : "Send Verification Link"}
          </Button>
          {message ? <span className="text-xs text-muted">{message}</span> : null}
          {devUrl ? (
            <Link
              href={devUrl}
              className="text-xs font-bold text-primary underline"
            >
              Verify now (Dev Link)
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 pt-2">
        <Button href="/profile" variant="outline" size="sm">
          Edit Profile &amp; Visibility
        </Button>
        <Button href="/forgot-password" variant="ghost" size="sm">
          Reset Password
        </Button>
      </div>
    </Card>
  );
}
