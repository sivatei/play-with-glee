"use client";

import Link from "next/link";
import { useState } from "react";
import { MailWarning } from "lucide-react";
import { useAuth } from "./AuthProvider";

export function VerifyEmailBanner() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  if (!user || user.emailVerified) {
    return null;
  }

  async function handleResend() {
    setSending(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        devVerificationUrl?: string | null;
      };
      if (!res.ok) {
        setStatusMessage(data.error ?? "Could not send verification link.");
      } else {
        setStatusMessage(data.message ?? "Verification link sent!");
        setDevUrl(data.devVerificationUrl ?? null);
      }
    } catch {
      setStatusMessage("Network error while sending verification link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border-b border-amber/35 bg-amber/12 px-4 py-2.5 text-sm text-ink sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MailWarning
            className="h-4 w-4 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>
            Please verify your email (<strong>{user.email}</strong>) so you
            don&apos;t lose access to your account.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {statusMessage ? (
            <span className="text-xs font-medium text-muted">
              {statusMessage}
            </span>
          ) : null}
          {devUrl ? (
            <Link
              href={devUrl}
              className="text-xs font-bold text-primary underline"
            >
              Verify now (Dev Link)
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="rounded-full border border-amber/40 bg-surface px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft disabled:opacity-50"
          >
            {sending ? "Sending..." : "Resend verification"}
          </button>
        </div>
      </div>
    </div>
  );
}
