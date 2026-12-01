import Link from "next/link";
import {
  ArrowRight,
  Award,
  Dice5,
  Gamepad2,
  Grid2x2,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { NAV_ITEMS } from "@/lib/navigation";
import { BRAND, GAME_CATEGORIES, STARTER_GAMES } from "@/lib/platform-data";

const PLATFORM_ROUTES = NAV_ITEMS.filter((item) => item.href !== "/");

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-6 glee-card-shadow sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge tone="primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Milestone 1 · App Foundation Ready
            </Badge>

            <div className="space-y-3">
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                {BRAND.name}
              </h1>
              <p className="font-display text-xl font-bold text-primary sm:text-2xl">
                {BRAND.tagline}
              </p>
              <p className="max-w-xl text-base leading-relaxed text-muted">
                {BRAND.summary} Jump into a relaxing solo puzzle, spin up a
                private room with an invite code, or test your skills in
                friendly multiplayer matches.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button href="/games" variant="primary" size="lg">
                Explore Game Library
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/rooms" variant="outline" size="lg">
                Preview Private Rooms
              </Button>
            </div>
          </div>

          {/* Right visual summary card */}
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-3xl border border-line bg-surface-soft/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
                <Grid2x2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">
                Solo &amp; Casual Play
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Enjoy puzzles like Sudoku anytime without competitive pressure.
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-surface-soft/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">
                Private Friend Rooms
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Share a short room code or link to gather and play together.
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-surface-soft/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo/15 text-indigo">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">
                Fair Skill Rankings
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Per-game competitive ratings stay separate from platform points.
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-surface-soft/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-amber/15 text-amber">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">
                Safe &amp; Welcoming
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Quick reactions first in public play, plus full privacy toggles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Starter Games Roadmap Preview */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="First Playable Lineup"
          title="Starting Small, Building Reliable"
          description="We are launching with Sudoku and Connect Four first, then adding Color Splash once rooms and multiplayer synchronization are rock-solid."
          action={
            <Button href="/games" variant="outline" size="sm">
              View All Categories
            </Button>
          }
        />

        <div className="grid gap-6 md:grid-cols-3">
          {STARTER_GAMES.map((game) => (
            <Card key={game.slug} interactive className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={game.accent}>{game.statusLabel}</Badge>
                  <span className="text-xs font-semibold text-muted">
                    {game.playersLabel}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-extrabold text-ink">
                    {game.title}
                  </h3>
                  <p className="text-xs font-semibold text-muted">
                    {game.category}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-muted">
                  {game.description}
                </p>
              </div>

              <div className="space-y-3 border-t border-line pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {game.modes.map((mode) => (
                    <Badge key={mode} tone="neutral">
                      {mode}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-muted">
                  <span>Target: {game.targetMilestone}</span>
                  <Link
                    href="/games"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    Library <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Four Game Categories */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Four Core Categories"
          title="Games Organized by How You Want to Play"
          description="Every game belongs to a clear category and supports only the solo or multiplayer modes that fit its rules."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GAME_CATEGORIES.map((category) => (
            <Card key={category.id} interactive className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone={category.accent}>
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  Category
                </Badge>
                <Dice5 className="h-5 w-5 text-muted" aria-hidden="true" />
              </div>

              <h3 className="font-display text-lg font-extrabold text-ink">
                {category.name}
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                {category.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {category.examples.map((example) => (
                  <span
                    key={example}
                    className="rounded-full bg-surface-soft px-2.5 py-1 text-[11px] font-semibold text-ink"
                  >
                    {example}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Platform Pages Directory (Milestone 1 Placeholders) */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Platform Map"
          title="Explore Upcoming Sections"
          description="Navigation and placeholder pages are wired up so you can test the full responsive layout as we build each milestone."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_ROUTES.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className="group rounded-3xl border border-line bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 glee-card-shadow"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-base font-extrabold text-ink group-hover:text-primary">
                  <Gamepad2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  {route.label}
                </span>
                <Badge tone="neutral">{route.milestone}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">{route.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Design Principle Callout */}
      <Card className="bg-surface-soft/70">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber/15 text-amber">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                Casual Points &amp; Competitive Ratings Stay Separate
              </h2>
              <p className="mt-1 text-sm text-muted">
                Platform points and cosmetics reward participation across the
                site, while competitive game rankings track true skill per game.
              </p>
            </div>
          </div>
          <Button href="/settings" variant="outline" size="sm" className="shrink-0">
            Theme &amp; Settings
          </Button>
        </div>
      </Card>
    </div>
  );
}
