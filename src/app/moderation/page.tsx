import { ModerationClient } from "@/components/moderation/ModerationClient";
import { requireUser } from "@/lib/auth/session";

export default async function ModerationPage() {
  await requireUser("/moderation");
  return <ModerationClient />;
}
