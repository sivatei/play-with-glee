"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

interface HostRoomButtonProps {
  gameSlug?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}

/** Creates a private room and jumps straight into its lobby. */
export function HostRoomButton({
  gameSlug = "connect-four",
  variant = "primary",
  size = "md",
  className = "",
  children,
}: HostRoomButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleHost() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug }),
      });
      if (res.status === 401) {
        router.push("/login?next=/");
        return;
      }
      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !data.code) {
        setError(data.error ?? "Could not create room.");
        return;
      }
      router.push(`/rooms/${data.code}`);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={busy}
        onClick={handleHost}
        className="w-full"
      >
        {busy ? "Creating..." : children}
      </Button>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-primary">
          {error}
        </p>
      ) : null}
    </div>
  );
}
