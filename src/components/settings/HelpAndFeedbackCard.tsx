"use client";

import { useState, type FormEvent } from "react";
import { HelpCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const HELP_TOPICS = [
  {
    q: "How do Private Rooms & Matchmaking work?",
    a: "Click Host on Games to open a Private Room and share the 6-character code or invite link, or open any game's details page and click Match to pair with a random player.",
  },
  {
    q: "What is the difference between Platform Points and Skill Rating?",
    a: "Platform Points and Levels come from playing any game, Daily/Weekly Events, and Achievements. Skill Rating (ELO) only changes in 1v1 multiplayer matches and is tracked per game.",
  },
  {
    q: "How do I keep my profile private or report a player?",
    a: "Change Profile Visibility in Edit Profile, or use the Block and Report buttons inside Friends and Messages.",
  },
];

export function HelpAndFeedbackCard() {
  const [category, setCategory] = useState("Feature Idea");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not send feedback.");
        return;
      }
      setMessage("");
      setFeedback(data.message ?? "Thanks for your feedback!");
    } catch {
      setError("Network error while sending feedback.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="space-y-6">
      <div className="flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 className="font-display text-lg font-bold text-ink">
          Help &amp; Feedback
        </h2>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {HELP_TOPICS.map((item) => (
          <div
            key={item.q}
            className="space-y-1.5 rounded-2xl border border-line bg-surface-soft/50 p-4"
          >
            <h3 className="font-display text-sm font-extrabold text-ink">
              {item.q}
            </h3>
            <p className="text-xs leading-relaxed text-muted">{item.a}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 border-t border-line pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-sm font-extrabold text-ink">
            Send Feedback or Report a Bug
          </p>
          <select
            aria-label="Feedback category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink outline-none focus:border-primary"
          >
            <option value="Feature Idea">Feature Idea</option>
            <option value="Bug Report">Bug Report</option>
            <option value="General Feedback">General Feedback</option>
          </select>
        </div>

        <textarea
          rows={3}
          maxLength={600}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share an idea, bug, or suggestion for Play With Glee..."
          className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
        />

        {error ? (
          <p role="alert" className="text-xs font-medium text-primary">
            {error}
          </p>
        ) : null}
        {feedback ? (
          <p className="text-xs font-medium text-secondary">{feedback}</p>
        ) : null}

        <Button type="submit" variant="primary" size="sm" disabled={sending}>
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {sending ? "Sending..." : "Submit Feedback"}
        </Button>
      </form>
    </Card>
  );
}
