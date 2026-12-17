import { notFound } from "next/navigation";
import { CheckersGame } from "@/components/games/CheckersGame";
import { ChessGame } from "@/components/games/ChessGame";
import { ColorSplashGame } from "@/components/games/ColorSplashGame";
import { ConnectFourGame } from "@/components/games/ConnectFourGame";
import { DailyWordGuessGame } from "@/components/games/DailyWordGuessGame";
import { LudoGame } from "@/components/games/LudoGame";
import { MemoryMatchGame } from "@/components/games/MemoryMatchGame";
import { ReactionSpeedGame } from "@/components/games/ReactionSpeedGame";
import { SudokuGame } from "@/components/games/SudokuGame";
import { TriviaBattlesGame } from "@/components/games/TriviaBattlesGame";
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

  switch (game.slug) {
    case "sudoku":
      return <SudokuGame game={game} />;
    case "connect-four":
      return <ConnectFourGame game={game} />;
    case "color-splash":
      return <ColorSplashGame game={game} />;
    case "checkers":
      return <CheckersGame game={game} />;
    case "chess":
      return <ChessGame game={game} />;
    case "memory-match":
      return <MemoryMatchGame game={game} />;
    case "ludo":
      return <LudoGame game={game} />;
    case "trivia-battles":
      return <TriviaBattlesGame game={game} />;
    case "reaction-speed":
      return <ReactionSpeedGame game={game} />;
    case "daily-word-guess":
      return <DailyWordGuessGame game={game} />;
    default:
      notFound();
  }
}
