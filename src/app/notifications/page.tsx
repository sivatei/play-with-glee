import { NotificationsClient } from "@/components/social/NotificationsClient";
import { requireUser } from "@/lib/auth/session";

export default async function NotificationsPage() {
  await requireUser("/notifications");
  return <NotificationsClient />;
}
