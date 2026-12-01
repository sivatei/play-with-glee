import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function ProfilePage() {
  return (
    <PlaceholderPage
      title="Player Profile"
      milestone="Milestone 2 (Core Profile) & Milestone 7 (Progression)"
      description="Your personal gaming identity showing your avatar, permanent Player ID, bio, game stats, and customizable cosmetics."
      plannedFeatures={[
        "Unique Player ID alongside an editable display username",
        "Total games played, wins, losses, win rate, and per-game stats",
        "Equipped profile frame, title, and avatar accessories (Version 2)",
        "Profile privacy controls (Public default, Friends-Only, or Private)",
      ]}
    />
  );
}
