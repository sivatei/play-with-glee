import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameIcon } from "@/components/games/GameIcon";
import { BackToGames, GameModeRows } from "@/components/games/GameModeRows";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  getAllGames,
  getGameBySlug,
  isPlayable,
} from "@/lib/games-catalog";

export function generateStaticParams() {
  return getAllGames().map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) {
    return { title: "Game Not Found — Play With Glee" };
  }
  return {
    title: `${game.title} — Play With Glee`,
    description: game.description,
  };
}

export default async function GameDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGameBySlug(slug);

  if (!game) {
    notFound();
  }

  const playable = isPlayable(game);
  const instructions = game.instructions;

  return (
    <div className="space-y-6">
      <BackToGames />

      {/* Header: icon + title */}
      <header className="flex items-center gap-5">
        <GameIcon slug={game.slug} size="xl" className="glee-card-shadow" />
        <div className="min-w-0 space-y-1.5">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
            {game.title}
          </h1>
          <p className="text-sm text-muted">{game.tagline}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{game.playersLabel}</Badge>
            <Badge tone="neutral">{game.estimatedDuration}</Badge>
            {!playable ? <Badge tone="amber">Coming soon</Badge> : null}
          </div>
        </div>
      </header>

      {/* Quick action */}
      {playable ? (
        <div className="sm:max-w-xs">
          <Button
            href={`/play/${game.slug}`}
            variant="primary"
            size="lg"
            className="w-full"
          >
            Play now
          </Button>
        </div>
      ) : null}

      {/* Modes as rows */}
      <section aria-labelledby="modes-heading" className="space-y-3">
        <h2
          id="modes-heading"
          className="text-xs font-bold tracking-wider text-muted uppercase"
        >
          Modes
        </h2>
        <GameModeRows game={game} />
      </section>

      {/* How to play */}
      <section aria-labelledby="rules-heading" className="space-y-3">
        <h2
          id="rules-heading"
          className="text-xs font-bold tracking-wider text-muted uppercase"
        >
          How to play
        </h2>
        <div className="space-y-4 rounded-3xl border border-line bg-surface p-5 glee-card-shadow">
          <p className="text-sm font-semibold text-ink">
            {instructions.objective}
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-muted uppercase">Rules</h3>
              <ul className="space-y-1.5 text-sm text-muted">
                {instructions.rules.map((rule) => (
                  <li key={rule} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-muted uppercase">Controls</h3>
              <ul className="space-y-1.5 text-sm text-muted">
                {instructions.controls.map((control) => (
                  <li key={control} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                    <span>{control}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
