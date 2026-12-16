"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { PublicUser } from "@/types/auth";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/profile";
  }
  return rawNext;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(() => {
    const err = searchParams.get("error");
    const provider = searchParams.get("provider");
    if (err === "oauth_not_configured") {
      const label = provider === "facebook" ? "Facebook" : "Google";
      return `${label} sign-in is not configured yet. Add ${label.toUpperCase()}_CLIENT_ID and ${label.toUpperCase()}_CLIENT_SECRET in your environment variables.`;
    }
    if (err === "suspended") {
      return "This account has been suspended by moderation.";
    }
    if (err === "oauth_failed") {
      return "Social sign-in was cancelled or failed. Please try again.";
    }
    return null;
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Could not sign in.");
        return;
      }

      setUser(data.user);
      router.push(getSafeNextPath(searchParams.get("next")));
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-6">
      <div className="space-y-2">
        <Badge tone="secondary">
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          Welcome Back
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-ink">
          Log In
        </h1>
        <p className="text-sm text-muted">
          Sign in using your <strong>Email</strong>, <strong>Username</strong>,
          or permanent <strong>Player ID</strong> (e.g.,{" "}
          <span className="font-mono">PWG-123456</span>).
        </p>
      </div>

      <SocialAuthButtons />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="identifier"
            className="text-sm font-semibold text-ink"
          >
            Email, Username, or Player ID
          </label>
          <input
            id="identifier"
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or PWG-123456"
            className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-ink"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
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
          {submitting ? "Signing In..." : "Log In"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        New to Play With Glee?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Suspense fallback={<Card>Loading sign-in form...</Card>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
