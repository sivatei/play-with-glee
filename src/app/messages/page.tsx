import { MessagesClient } from "@/components/social/MessagesClient";
import { requireUser } from "@/lib/auth/session";

export default async function MessagesPage() {
  const user = await requireUser("/messages");
  return <MessagesClient currentUserId={user.id} />;
}
