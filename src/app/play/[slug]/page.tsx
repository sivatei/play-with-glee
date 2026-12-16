import { notFound } from "next/navigation";
import { ConnectFourGame } from "@/components/games/ConnectFourGame";
import { GameIcon } from "@/components/games/GameIcon";
import { ReactionSpeedGame } from "@/components/games/ReactionSpeedGame";
import { SudokuGame } from "@/components/games/SudokuGame";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth/session";
import { getGameBySlug } from "@/lib/games-catalog";

export default async function PlayGamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await requireUser(`/play/${slug}`);

  const game = getGameBySlug(slug);
  if (!game) {
    notFound();
  }

  if (game.slug === "sudoku") {
    return <SudokuGame game={game} />;
  }

  if (game.slug === "connect-four") {
    return <ConnectFourGame game={game} />;
  }

  if (game.slug === "reaction-speed") {
    return <ReactionSpeedGame game={game} />;
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <Card className="space-y-4 text-center">
        <GameIcon slug={game.slug} size="lg" className="mx-auto" />
        <h1 className="font-display text-2xl font-extrabold text-ink">
          {game.title} is coming soon
        </h1>
        <div className="flex justify-center gap-3">
          <Button href="/" variant="primary" size="sm">
            Browse games
          </Button>
          <Button href={`/games/${game.slug}`} variant="outline" size="sm">
            Rules
          </Button>
        </div>
      </Card>
    </div>
  );
}
