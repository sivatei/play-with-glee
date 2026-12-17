import { MatchmakingClient } from "@/components/multiplayer/MatchmakingClient";
import { requireUser } from "@/lib/auth/session";

export default async function MatchmakingPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string }>;
}) {
  await requireUser("/matchmaking");
  const { game } = await searchParams;
  return <MatchmakingClient initialGameSlug={game} />;
}
