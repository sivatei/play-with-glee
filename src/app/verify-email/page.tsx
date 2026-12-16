"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { refreshUser } = useAuth();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token
      ? "Verifying your email..."
      : "No verification token found in this link.",
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;
    async function verify() {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json()) as {
          message?: string;
          error?: string;
        };
        if (cancelled) {
          return;
        }
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error ?? "Verification failed.");
          return;
        }
        await refreshUser();
        setStatus("success");
        setMessage(data.message ?? "Your email has been verified!");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Network error while verifying email.");
        }
      }
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, [token, refreshUser]);

  return (
    <Card className="space-y-5">
      <Badge tone={status === "error" ? "primary" : "secondary"}>
        {status === "success" ? (
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : status === "error" ? (
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        Email Verification
      </Badge>

      <h1 className="font-display text-3xl font-extrabold text-ink">
        {status === "success"
          ? "Email Verified!"
          : status === "error"
            ? "Verification Issue"
            : "Checking Link..."}
      </h1>
      <p className="text-sm text-muted">{message}</p>

      <div className="flex flex-wrap gap-3">
        <Button href="/profile" variant="primary">
          Go to Profile
        </Button>
        <Button href="/" variant="outline">
          Back Home
        </Button>
      </div>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Suspense fallback={<Card>Verifying email...</Card>}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
