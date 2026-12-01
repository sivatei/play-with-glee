import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function NotificationsPage() {
  return (
    <PlaceholderPage
      title="Notifications"
      milestone="Milestone 6 — Version 2 Social Features"
      description="Stay updated on incoming room invitations, friend requests, and newly unlocked achievements."
      plannedFeatures={[
        "Private room invitations with one-click join links",
        "Friend request alerts and email verification reminders",
        "Achievement unlock and daily challenge completion notices",
      ]}
    />
  );
}
