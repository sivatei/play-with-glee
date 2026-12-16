"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setDevResetUrl(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });

      const data = (await res.json()) as {
        message?: string;
        devResetUrl?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Could not send reset link.");
        return;
      }

      setMessage(
        data.message ??
          "If an account matches, a password reset link has been sent.",
      );
      setDevResetUrl(data.devResetUrl ?? null);
    } catch {
      setError("Network error while requesting password reset.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card className="space-y-6">
        <div className="space-y-2">
          <Badge tone="amber">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Password Recovery
          </Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink">
            Reset Your Password
          </h1>
          <p className="text-sm text-muted">
            Enter your account email or permanent Player ID (e.g.,{" "}
            <span className="font-mono">PWG-123456</span>) to receive a
            one-time reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="identifier"
              className="text-sm font-semibold text-ink"
            >
              Email or Player ID
            </label>
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or PWG-123456"
              className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary"
            >
              {error}
            </p>
          ) : null}

          {message ? (
            <div className="rounded-2xl border border-secondary/35 bg-secondary/10 p-4 text-sm text-ink space-y-2">
              <p>{message}</p>
              {devResetUrl ? (
                <Link
                  href={devResetUrl}
                  className="inline-block text-xs font-bold text-primary underline"
                >
                  Open Password Reset Link (Dev Preview)
                </Link>
              ) : null}
            </div>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to Log In
          </Link>
        </p>
      </Card>
    </div>
  );
}
