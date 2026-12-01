import { PlaceholderPage } from "@/components/layout/PlaceholderPage";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Card } from "@/components/ui/Card";

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      milestone="Milestone 1 (Theme) & Milestone 2 (Account & Privacy)"
      description="Manage your visual theme, account credentials, notification preferences, and profile privacy controls."
      plannedFeatures={[
        "Light and Dark theme switcher (active now below)",
        "Account email verification status and password updates (Milestone 2)",
        "Username editing while keeping permanent Player ID (Milestone 2)",
        "Granular profile privacy toggles (Version 2)",
      ]}
      extraContent={
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Appearance Theme
            </h2>
            <p className="text-sm text-muted">
              Switch between Light and Dark mode. Your preference is saved in
              this browser.
            </p>
          </div>
          <ThemeToggle showLabel />
        </Card>
      }
    />
  );
}
