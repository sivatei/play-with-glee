"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Dices, Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { PublicUser } from "@/types/auth";

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function buildRandomSuggestion() {
  const adjectives = ["Sunny", "Clever", "Bouncy", "Cozy", "Lucky", "Happy"];
  const nouns = ["Fox", "Otter", "Panda", "Owl", "Koala", "Rabbit"];
  const num = Math.floor(10 + Math.random() * 989);
  const username = `${pickRandom(adjectives)}${pickRandom(nouns)}${num}`;

  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return { username, password };
}

export default function RegisterPage() {
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{
    user: PublicUser;
    devVerificationUrl: string | null;
  } | null>(null);

  function handleSuggestCredentials() {
    const suggestion = buildRandomSuggestion();
    setUsername(suggestion.username);
    setPassword(suggestion.password);
    setShowPassword(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, password }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        devVerificationUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Registration failed.");
        return;
      }

      setUser(data.user);
      setCreated({
        user: data.user,
        devVerificationUrl: data.devVerificationUrl ?? null,
      });
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="mx-auto max-w-lg">
        <Card className="space-y-5">
          <Badge tone="secondary">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Welcome to Play With Glee!
          </Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink">
            Account Created
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Save your permanent <strong>Player ID</strong> below — you can use
            it alongside your email or username whenever you sign in.
          </p>

          <div className="rounded-2xl border border-line bg-surface-soft/80 p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Username</span>
              <span className="font-bold text-ink">{created.user.username}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Permanent Player ID</span>
              <span className="font-mono font-bold text-primary">
                {created.user.playerId}
              </span>
            </div>
          </div>

          {created.devVerificationUrl ? (
            <div className="rounded-2xl border border-amber/35 bg-amber/10 p-4 text-xs text-ink space-y-2">
              <p className="font-semibold">
                Development Email Preview: Verify your email anytime
              </p>
              <Link
                href={created.devVerificationUrl}
                className="inline-block font-bold text-primary underline"
              >
                Click here to verify {created.user.email}
              </Link>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button href="/profile" variant="primary">
              Go to My Profile
            </Button>
            <Button href="/" variant="outline">
              Explore Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card className="space-y-6">
        <div className="space-y-2">
          <Badge tone="primary">
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Create Your Account
          </Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink">
            Join Play With Glee
          </h1>
          <p className="text-sm text-muted">
            Get a permanent Player ID, save your game stats, and customize your
            profile.
          </p>
        </div>

        <SocialAuthButtons />

        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface-soft/60 px-4 py-3">
          <span className="text-xs font-medium text-muted">
            Want a quick start?
          </span>
          <button
            type="button"
            onClick={handleSuggestCredentials}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-primary border border-line hover:border-primary/40"
          >
            <Dices className="h-3.5 w-3.5" aria-hidden="true" />
            Generate Username &amp; Password
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-semibold text-ink">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="text-sm font-semibold text-ink"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              minLength={3}
              maxLength={24}
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="SunnyFox42 (changeable later)"
              className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 pr-11 text-sm text-ink focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3 flex items-center text-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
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
            {submitting ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
