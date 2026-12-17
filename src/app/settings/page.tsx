import { AccountSettingsCard } from "@/components/settings/AccountSettingsCard";
import { BlockManagementCard } from "@/components/settings/BlockManagementCard";
import { HelpAndFeedbackCard } from "@/components/settings/HelpAndFeedbackCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth/session";

export default async function SettingsPage() {
  const user = await requireUser("/settings");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-ink">
          Settings
        </h1>
        <p className="text-sm text-muted">
          Manage your appearance theme, account verification, and profile
          preferences.
        </p>
      </div>

      <AccountSettingsCard user={user} />

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Appearance Theme
          </h2>
          <p className="text-sm text-muted">
            Switch between Light and Dark mode. Your preference is saved in this
            browser.
          </p>
        </div>
        <ThemeToggle showLabel />
      </Card>

      <BlockManagementCard />

      <HelpAndFeedbackCard />
    </div>
  );
}
