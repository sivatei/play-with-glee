import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlockManagementCard } from "@/components/settings/BlockManagementCard";
import { requireUser } from "@/lib/auth/session";

export default async function BlockedPlayersSettingsPage() {
  await requireUser("/settings/blocked");

  return (
    <div className="space-y-6">
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Settings
      </Link>

      <BlockManagementCard />
    </div>
  );
}
