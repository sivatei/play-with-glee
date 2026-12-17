"use client";

import { useState } from "react";
import { Award, Check, Lock, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { AchievementIcon } from "@/components/progression/AchievementIcon";
import { CosmeticIcon } from "@/components/progression/CosmeticIcon";
import { TierBadgeIcon } from "@/components/progression/TierBadgeIcon";
import { GAMES_CATALOG } from "@/lib/games-catalog";
import { getSeasonalTier } from "@/types/community";
import {
  ACHIEVEMENTS,
  COSMETICS,
  type CosmeticCategory,
  type ProgressionSummary,
} from "@/types/progression";

export function ProgressionCard({
  progression,
}: {
  progression: ProgressionSummary;
}) {
  const unlockedAchSet = new Set(
    progression.unlockedAchievements.map((a) => a.key),
  );
  const rankedRoster = GAMES_CATALOG.filter(
    (g) => g.modes.includes("1v1") || g.modes.includes("Multiplayer"),
  );
  const ratingBySlug = new Map(
    progression.gameRatings.map((r) => [r.gameSlug, r.rating]),
  );
  const ratedGames = progression.gameRatings.filter((r) => r.matchesPlayed > 0);
  const overallRating =
    rankedRoster.length > 0
      ? Math.round(
          rankedRoster.reduce(
            (sum, g) => sum + (ratingBySlug.get(g.slug) ?? 1000),
            0,
          ) / rankedRoster.length,
        )
      : 1000;
  const totalWins = ratedGames.reduce((sum, r) => sum + r.wins, 0);
  const totalLosses = ratedGames.reduce((sum, r) => sum + r.losses, 0);
  const totalDraws = ratedGames.reduce((sum, r) => sum + r.draws, 0);
  const overallTier = getSeasonalTier(overallRating);

  return (
    <div className="space-y-8">
      {/* Level, Points & Competitive Rating Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-3 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber" aria-hidden="true" />
              <h2 className="font-display text-xl font-extrabold text-ink">
                Level {progression.level}
              </h2>
            </div>
            <Badge tone="primary">
              {progression.platformPoints} Platform Points
            </Badge>
          </div>

          <div className="space-y-1.5">
            <div className="h-3 w-full overflow-hidden rounded-full bg-surface-soft">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progression.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                {progression.progressPercent} / 100 pts to Level{" "}
                {progression.level + 1}
              </span>
              <span>
                Weekly: {progression.weeklyPoints} pts · Streak:{" "}
                {progression.winStreak}
              </span>
            </div>
          </div>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-secondary" aria-hidden="true" />
              <h2 className="font-display text-base font-extrabold text-ink">
                Overall Rating
              </h2>
            </div>
            <Badge tone={overallTier.tone}>
              <TierBadgeIcon tierName={overallTier.name} className="h-4 w-5" />
              {overallTier.name}
            </Badge>
          </div>
          <p className="font-display text-3xl font-extrabold text-secondary">
            {overallRating}
          </p>
          <p className="text-xs text-muted">
            {ratedGames.length > 0
              ? `${totalWins}W · ${totalLosses}L · ${totalDraws}D across ${ratedGames.length} ${ratedGames.length === 1 ? "game" : "games"}`
              : "Unranked yet · Play a 1v1 multiplayer match"}
          </p>
        </Card>
      </div>

      {/* Achievements */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber" aria-hidden="true" />
            <h2 className="font-display text-xl font-extrabold text-ink">
              Achievements ({unlockedAchSet.size}/{ACHIEVEMENTS.length})
            </h2>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchSet.has(ach.key);
            return (
              <div
                key={ach.key}
                className={`rounded-2xl border p-4 ${
                  unlocked
                    ? "border-secondary/40 bg-secondary/10"
                    : "border-line bg-surface-soft/40 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <AchievementIcon
                    achievementKey={ach.key}
                    className="h-12 w-12"
                  />
                  <Badge tone={unlocked ? "secondary" : "neutral"}>
                    {unlocked ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Unlocked
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" />+
                        {ach.pointsReward} pts
                      </>
                    )}
                  </Badge>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold text-ink">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs text-muted">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function CosmeticWardrobe({
  progression,
  onProgressionChange,
}: {
  progression: ProgressionSummary;
  onProgressionChange: (next: ProgressionSummary) => void;
}) {
  const [equipping, setEquipping] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unlockedCosSet = new Set(progression.unlockedCosmetics);

  async function handleEquip(category: CosmeticCategory, key: string) {
    setError(null);
    setEquipping(key);
    try {
      const res = await fetch("/api/progression/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, key }),
      });
      const data = (await res.json()) as {
        progression?: ProgressionSummary;
        error?: string;
      };
      if (!res.ok || !data.progression) {
        setError(data.error ?? "Could not equip item.");
        return;
      }
      onProgressionChange(data.progression);
    } finally {
      setEquipping(null);
    }
  }

  const cosmeticGroups: {
    category: CosmeticCategory;
    title: string;
    equippedKey: string;
  }[] = [
    {
      category: "frame",
      title: "Avatar Frames",
      equippedKey: progression.equippedFrame,
    },
    {
      category: "title",
      title: "Player Titles",
      equippedKey: progression.equippedTitle,
    },
    {
      category: "bg",
      title: "Profile Backgrounds",
      equippedKey: progression.equippedBg,
    },
  ];

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-extrabold text-ink">
          Cosmetic Rewards
        </h2>
        <p className="text-sm text-muted">
          Equip frames, titles, and backgrounds unlocked through levels and
          achievements. Cosmetics are purely visual.
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-medium text-primary">
          {error}
        </p>
      ) : null}

      <div className="space-y-5">
        {cosmeticGroups.map((group) => {
          const items = COSMETICS.filter(
            (c) => c.category === group.category,
          );
          return (
            <div key={group.category} className="space-y-2.5">
              <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                {group.title}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => {
                  const unlocked = unlockedCosSet.has(item.key);
                  const equipped = group.equippedKey === item.key;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={!unlocked || equipped || equipping === item.key}
                      onClick={() => handleEquip(group.category, item.key)}
                      className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                        equipped
                          ? "border-primary bg-primary/10"
                          : unlocked
                            ? "border-line bg-surface-soft/60 hover:border-primary/40"
                            : "border-line bg-surface-soft/30 opacity-60"
                      }`}
                    >
                      <CosmeticIcon itemKey={item.key} className="h-12 w-12" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-extrabold text-ink">
                            {item.label}
                          </span>
                          {equipped ? (
                            <Badge tone="primary">Equipped</Badge>
                          ) : !unlocked ? (
                            <Lock
                              className="h-3.5 w-3.5 shrink-0 text-muted"
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <span className="block text-[11px] text-muted">
                          {item.unlockHint}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
