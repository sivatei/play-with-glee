import Link from "next/link";
import { Ban, ChevronRight, HelpCircle } from "lucide-react";
import { AccountSettingsCard } from "@/components/settings/AccountSettingsCard";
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/settings/blocked" className="group block">
          <Card
            interactive
            className="flex h-full items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                <Ban className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Block Management
                </h2>
                <p className="text-xs text-muted">
                  View and unblock blocked players
                </p>
              </div>
            </div>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Card>
        </Link>

        <Link href="/settings/help" className="group block">
          <Card
            interactive
            className="flex h-full items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Help &amp; Feedback
                </h2>
                <p className="text-xs text-muted">
                  FAQ, bug reports, and suggestions
                </p>
              </div>
            </div>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Card>
        </Link>
      </div>
    </div>
  );
}
