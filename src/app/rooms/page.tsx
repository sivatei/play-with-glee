import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function PrivateRoomsPage() {
  return (
    <PlaceholderPage
      title="Private Rooms"
      milestone="Milestone 5 — Multiplayer Foundation"
      description="Create invite-only game rooms with short room codes and shareable URLs to play directly with friends."
      plannedFeatures={[
        "Create a room and generate a unique 6-character code + invite link",
        "Join an existing room by entering a room code",
        "Pre-game Lobby with player roster and Ready / Unready toggles",
        "Host controls to choose the game, start matches, and handle disconnects",
      ]}
    />
  );
}
