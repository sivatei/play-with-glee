import { MessagesClient } from "@/components/social/MessagesClient";
import { requireUser } from "@/lib/auth/session";
import { loadMessagesData } from "@/lib/social/messages";

export const dynamic = "force-dynamic";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ with?: string }>;
}) {
  const user = await requireUser("/messages");
  const { with: withUserId } = await searchParams;
  const initialData = await loadMessagesData(user.id, withUserId ?? null);

  return (
    <MessagesClient
      currentUserId={user.id}
      initialConversations={initialData.conversations}
      initialSelectedFriendId={initialData.selectedFriendId}
      initialMessages={initialData.messages}
    />
  );
}
