import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function MatchmakingPage() {
  return (
    <PlaceholderPage
      title="Public Matchmaking"
      milestone="Milestone 5 — Multiplayer Foundation"
      description="Queue up for random opponents in supported multiplayer games with clean cancelation and disconnect protection."
      plannedFeatures={[
        "Select a game and mode (starting with Connect Four 1v1)",
        "Live search queue with wait timer and instant Cancel button",
        "Automatic pairing and transition into the live Game Interface",
        "Quick reaction communication initially to keep public play friendly",
      ]}
    />
  );
}
