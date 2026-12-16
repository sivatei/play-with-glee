import { MatchmakingClient } from "@/components/multiplayer/MatchmakingClient";
import { requireUser } from "@/lib/auth/session";

export default async function MatchmakingPage() {
  await requireUser("/matchmaking");
  return <MatchmakingClient />;
}
