import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function MessagesPage() {
  return (
    <PlaceholderPage
      title="Private Messages"
      milestone="Milestone 6 — Version 2 Social Features"
      description="Chat 1-on-1 with accepted friends outside of matches to plan game nights or celebrate wins."
      plannedFeatures={[
        "Conversation list with unread message indicators",
        "Friend-only messaging by default to prevent stranger spam",
        "Emoji reactions, mute, block, and message reporting tools",
      ]}
    />
  );
}
