"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Shield,
  ShieldAlert,
  UserCheck,
  VolumeX,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ReportItem {
  id: string;
  context: string;
  reason: string;
  details: string;
  status: string;
  moderatorNote: string;
  createdAt: string;
  resolvedAt: string | null;
  reporter: { userId: string; username: string; playerId: string };
  reported: {
    userId: string;
    username: string;
    playerId: string;
    accountStatus: string;
  };
}

export function ModerationClient() {
  const [isModerator, setIsModerator] = useState(false);
  const [canBootstrap, setCanBootstrap] = useState(false);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    try {
      const res = await fetch("/api/moderation/reports", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        isModerator: boolean;
        canBootstrapAdmin: boolean;
        reports: ReportItem[];
      };
      setIsModerator(Boolean(data.isModerator));
      setCanBootstrap(Boolean(data.canBootstrapAdmin));
      setReports(data.reports ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  async function handleClaimOwner() {
    setError(null);
    const res = await fetch("/api/moderation/claim-owner", { method: "POST" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not claim administrator role.");
      return;
    }
    setFeedback("You are now Platform Administrator!");
    await loadReports();
  }

  async function applyAction(
    reportId: string,
    reportStatus: "reviewed" | "resolved" | "dismissed",
    accountAction: "none" | "mute" | "suspend" | "restore",
    moderatorNote: string,
  ) {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/moderation/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportId,
        reportStatus,
        accountAction,
        moderatorNote,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not apply moderation action.");
      return;
    }
    setFeedback("Moderation action applied.");
    await loadReports();
  }

  if (loading) {
    return (
      <Card>
        <p className="text-sm text-muted">Loading moderation dashboard...</p>
      </Card>
    );
  }

  if (!isModerator) {
    return (
      <Card className="mx-auto max-w-lg space-y-4">
        <Badge tone="amber">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          Moderator Access Required
        </Badge>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Moderation Suite
        </h1>
        {canBootstrap ? (
          <>
            <p className="text-sm text-muted">
              No platform administrator has been assigned yet. As the platform
              owner, you can claim the initial Admin role right here.
            </p>
            {error ? (
              <p className="text-xs font-semibold text-primary">{error}</p>
            ) : null}
            <Button type="button" variant="primary" onClick={handleClaimOwner}>
              <Shield className="h-4 w-4" aria-hidden="true" />
              Claim Platform Admin Role
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted">
            This dashboard is restricted to platform moderators and admins.
          </p>
        )}
      </Card>
    );
  }

  const openCount = reports.filter((r) => r.status === "open").length;
  const filteredReports = reports.filter((r) => {
    if (filter === "open") return r.status === "open";
    if (filter === "closed") return r.status !== "open";
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Moderation Dashboard
        </h1>
      </div>

      {error ? (
        <p className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          {error}
        </p>
      ) : null}

      {feedback ? (
        <p className="rounded-2xl border border-secondary/40 bg-secondary/10 px-4 py-3 text-sm font-medium text-secondary">
          {feedback}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Open Reports</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-primary">
            {openCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Total Reports</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink">
            {reports.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Resolved / Dismissed</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
            {reports.length - openCount}
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "open", "closed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === tab
                ? "bg-primary text-white"
                : "border border-line bg-surface text-ink hover:border-primary/40"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <Card className="space-y-4">
        {filteredReports.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            No reports in this view.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="space-y-3 rounded-2xl border border-line bg-surface-soft/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={report.status === "open" ? "primary" : "secondary"}
                    >
                      {report.status}
                    </Badge>
                    <Badge tone="neutral">{report.context}</Badge>
                    <Badge
                      tone={
                        report.reported.accountStatus === "active"
                          ? "secondary"
                          : "amber"
                      }
                    >
                      Account: {report.reported.accountStatus}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted">
                    {new Date(report.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="text-sm space-y-1">
                  <p className="text-ink">
                    <strong>Reported:</strong> {report.reported.username} (
                    <span className="font-mono text-xs">
                      {report.reported.playerId}
                    </span>
                    ) · <strong>By:</strong> {report.reporter.username}
                  </p>
                  <p className="text-muted">
                    <strong>Reason:</strong> {report.reason}
                    {report.details ? ` — ${report.details}` : ""}
                  </p>
                  {report.moderatorNote ? (
                    <p className="text-xs text-indigo">
                      <strong>Moderator Note:</strong> {report.moderatorNote}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      applyAction(
                        report.id,
                        "dismissed",
                        "none",
                        "Dismissed after review",
                      )
                    }
                  >
                    Dismiss
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      applyAction(
                        report.id,
                        "resolved",
                        "none",
                        "Warning issued",
                      )
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Resolve
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      applyAction(
                        report.id,
                        "resolved",
                        "mute",
                        "Account muted by moderator",
                      )
                    }
                  >
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    Mute User
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      applyAction(
                        report.id,
                        "resolved",
                        "suspend",
                        "Account suspended by moderator",
                      )
                    }
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Suspend User
                  </Button>
                  {report.reported.accountStatus !== "active" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        applyAction(
                          report.id,
                          "resolved",
                          "restore",
                          "Account restored to active",
                        )
                      }
                    >
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Restore Active
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
