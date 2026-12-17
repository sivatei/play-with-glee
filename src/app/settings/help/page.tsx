import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HelpAndFeedbackCard } from "@/components/settings/HelpAndFeedbackCard";
import { requireUser } from "@/lib/auth/session";

export default async function HelpSettingsPage() {
  await requireUser("/settings/help");

  return (
    <div className="space-y-6">
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Settings
      </Link>

      <HelpAndFeedbackCard />
    </div>
  );
}
