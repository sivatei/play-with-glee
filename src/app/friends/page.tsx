import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function FriendsPage() {
  return (
    <PlaceholderPage
      title="Friends & Social"
      milestone="Milestone 6 — Version 2 Social Features"
      description="Friends are the heart of Play With Glee—manage friend requests, see who is online, and invite friends straight into a room."
      plannedFeatures={[
        "Search players by username or Player ID and send friend requests",
        "Online, In-Game, Busy, and Offline presence indicators",
        "Recently Played With list for quick post-match friend requests",
        "Block and Report controls to keep your community safe",
      ]}
    />
  );
}
