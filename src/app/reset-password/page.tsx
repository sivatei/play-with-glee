"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <Card className="space-y-5">
        <Badge tone="secondary">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Password Updated
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-ink">
          All Set!
        </h1>
        <p className="text-sm text-muted">
          Your password has been updated and older sessions have been signed out.
        </p>
        <Button href="/login" variant="primary">
          Log In with New Password
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-6">
      <div className="space-y-2">
        <Badge tone="amber">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Choose New Password
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-ink">
          Set a New Password
        </h1>
      </div>

      {!token ? (
        <div className="space-y-3 text-sm text-muted">
          <p>Missing reset token. Please request a new reset link.</p>
          <Button href="/forgot-password" variant="outline">
            Request Reset Link
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="text-sm font-semibold text-ink"
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? "Updating..." : "Update Password"}
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-muted">
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Back to Log In
        </Link>
      </p>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Suspense fallback={<Card>Loading reset form...</Card>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
