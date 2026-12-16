import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Lock, Pencil, Shield } from "lucide-react";
import {
  CopyPlayerIdButton,
  PlayerProfileActions,
} from "@/components/profile/PlayerProfileActions";
import { ProgressionCard } from "@/components/progression/ProgressionCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { getCurrentUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db";
import { getUserProgression } from "@/lib/progression/engine";
import { getCosmeticByKey } from "@/types/progression";

export const dynamic = "force-dynamic";

interface PlayerRow {
  id: string;
  player_id: string;
  username: string;
  avatar_id: string;
  bio: string;
  profile_visibility: string;
  games_played: number;
  wins: number;
  losses: number;
  favorite_game: string;
  equipped_frame: string;
  equipped_title: string;
  equipped_bg: string;
  created_at: string | Date;
}

export default async function PublicPlayerProfilePage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const { playerId } = await params;
  const decoded = decodeURIComponent(playerId).trim();
  const sql = getSql();

  const rows = (await sql`
    SELECT
      id,
      player_id,
      username,
      avatar_id,
      bio,
      profile_visibility,
      games_played,
      wins,
      losses,
      favorite_game,
      equipped_frame,
      equipped_title,
      equipped_bg,
      created_at
    FROM users
    WHERE UPPER(player_id) = ${decoded.toUpperCase()}
       OR id::text = ${decoded}
    LIMIT 1
  `) as PlayerRow[];

  const row = rows[0];
  if (!row) {
    notFound();
  }

  const viewer = await getCurrentUser();
  const isOwner = viewer?.id === String(row.id);

  let isFriend = false;
  let isPending = false;

  if (viewer && !isOwner) {
    const fRows = (await sql`
      SELECT status
      FROM friendships
      WHERE (requester_id = ${viewer.id} AND addressee_id = ${row.id})
         OR (requester_id = ${row.id} AND addressee_id = ${viewer.id})
      LIMIT 1
    `) as { status: string }[];
    if (fRows[0]?.status === "accepted") isFriend = true;
    if (fRows[0]?.status === "pending") isPending = true;
  }

  const visibility = row.profile_visibility || "public";
  const canViewFull =
    isOwner ||
    visibility === "public" ||
    (visibility === "friends" && isFriend);

  const activeFrame = getCosmeticByKey(row.equipped_frame || "none");
  const activeBg = getCosmeticByKey(row.equipped_bg || "default");
  const winRate =
    row.games_played > 0 ? Math.round((row.wins / row.games_played) * 100) : 0;

  const progression = canViewFull
    ? await getUserProgression(String(row.id))
    : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <Link
          href="/friends"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
      </div>

      {/* Identity Header Card */}
      <Card className={`p-4 sm:p-6 ${activeBg?.previewClass ?? ""}`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
            <PlayerAvatar
              avatarId={row.avatar_id || "owl"}
              size="xl"
              frameKey={row.equipped_frame || "none"}
              className={activeFrame?.previewClass ?? "ring-1 ring-line"}
            />
            <div className="min-w-0 w-full space-y-1.5">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h1 className="max-w-full break-words font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  {row.username}
                </h1>
                <Badge tone="indigo">
                  {row.equipped_title || "Newcomer"}
                </Badge>
                <CopyPlayerIdButton playerId={row.player_id} />
              </div>
              {canViewFull ? (
                <p className="text-sm text-muted">
                  {row.bio || "No bio yet."}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Joined {new Date(row.created_at).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  Visibility: {visibility}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {isOwner ? (
              <Button href="/profile" variant="outline" size="sm">
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Manage Profile
              </Button>
            ) : viewer ? (
              <PlayerProfileActions
                targetUserId={String(row.id)}
                isFriend={isFriend}
                isPending={isPending}
              />
            ) : null}
          </div>
        </div>
      </Card>

      {canViewFull && progression ? (
        <>
          {/* Core Statistics */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            <Card className="p-4">
              <p className="text-xs font-semibold text-muted">Games Played</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink">
                {row.games_played}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-semibold text-muted">Wins</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
                {row.wins}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-semibold text-muted">Losses</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink">
                {row.losses}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-semibold text-muted">Win Rate</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-primary">
                {winRate}%
              </p>
            </Card>
            <Card className="col-span-2 p-4 lg:col-span-1">
              <p className="text-xs font-semibold text-muted">Favorite Game</p>
              <p className="mt-1 font-display text-lg font-extrabold text-indigo">
                {row.favorite_game}
              </p>
            </Card>
          </div>

          <ProgressionCard progression={progression} />
        </>
      ) : (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <Lock className="h-6 w-6 text-muted" aria-hidden="true" />
          <p className="font-display text-lg font-extrabold text-ink">
            {visibility === "friends"
              ? "Friends-Only Profile"
              : "Private Profile"}
          </p>
          <p className="max-w-md text-sm text-muted">
            {visibility === "friends"
              ? "Add this player as a friend to view their stats, achievements, and ratings."
              : "This player has set their profile statistics and achievements to private."}
          </p>
        </Card>
      )}
    </div>
  );
}
