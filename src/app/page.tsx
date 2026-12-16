import { GameHub } from "@/components/games/GameHub";
import { getAllGames } from "@/lib/games-catalog";

export default function HomePage() {
  return <GameHub games={getAllGames()} />;
}
