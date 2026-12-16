import { RoomsHubClient } from "@/components/multiplayer/RoomsHubClient";
import { requireUser } from "@/lib/auth/session";

export default async function PrivateRoomsPage() {
  await requireUser("/rooms");
  return <RoomsHubClient />;
}
