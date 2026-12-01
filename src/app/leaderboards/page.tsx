import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function LeaderboardsPage() {
  return (
    <PlaceholderPage
      title="Leaderboards"
      milestone="Milestone 7 — Version 2 Progression"
      description="Compare progress across global, weekly, friends, and independent per-game competitive rankings."
      plannedFeatures={[
        "Global Leaderboard and Weekly Leaderboard based on platform activity",
        "Independent game-specific skill ratings (e.g., Connect Four vs Chess)",
        "Friends Leaderboard to track friendly rivalry with accepted friends",
        "Strict separation between cosmetic Platform Points and skill ratings",
      ]}
    />
  );
}
