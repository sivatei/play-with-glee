import { FriendsClient } from "@/components/social/FriendsClient";
import { requireUser } from "@/lib/auth/session";

export default async function FriendsPage() {
  await requireUser("/friends");
  return <FriendsClient />;
}
