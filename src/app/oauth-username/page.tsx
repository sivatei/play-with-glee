"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { UserCheck } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { PublicUser } from "@/types/auth";

function OAuthUsernameForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const [username, setUsername] = useState(
    searchParams.get("suggested") ?? "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/oauth/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Could not save username.");
        return;
      }

      setUser(data.user);
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-6">
      <div className="space-y-2">
        <Badge tone="primary">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          One Last Step
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-ink">
          Choose Your Username
        </h1>
        <p className="text-sm text-muted">
          Pick a unique display username for Play With Glee. That&apos;s all we
          need!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="oauth-username"
            className="text-sm font-semibold text-ink"
          >
            Username
          </label>
          <input
            id="oauth-username"
            type="text"
            required
            minLength={3}
            maxLength={24}
            pattern="[a-zA-Z0-9_]+"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. GleePlayer_99"
            className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
          />
          <p className="text-xs text-muted">
            3–24 characters using letters, numbers, or underscores.
          </p>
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
          {submitting ? "Creating Account..." : "Continue"}
        </Button>
      </form>
    </Card>
  );
}

export default function OAuthUsernamePage() {
  return (
    <div className="mx-auto max-w-lg">
      <Suspense fallback={<Card>Loading...</Card>}>
        <OAuthUsernameForm />
      </Suspense>
    </div>
  );
}
