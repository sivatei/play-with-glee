"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  MailWarning,
  Pencil,
  Save,
  Shield,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { PlayerTitleTag } from "@/components/progression/PlayerTitleTag";
import {
  CosmeticWardrobe,
  ProgressionCard,
} from "@/components/progression/ProgressionCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import {
  STARTER_AVATARS,
  type ProfileVisibility,
  type PublicUser,
} from "@/types/auth";
import {
  getCosmeticByKey,
  type ProgressionSummary,
} from "@/types/progression";

export function ProfileEditor({
  initialUser,
  initialProgression,
}: {
  initialUser: PublicUser;
  initialProgression: ProgressionSummary;
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [profile, setProfile] = useState<PublicUser>(initialUser);
  const [progression, setProgression] =
    useState<ProgressionSummary>(initialProgression);
  const [username, setUsername] = useState(initialUser.username);
  const [bio, setBio] = useState(initialUser.bio);
  const [avatarId, setAvatarId] = useState(initialUser.avatarId);
  const [favoriteGame, setFavoriteGame] = useState(initialUser.favoriteGame);
  const [visibility, setVisibility] = useState<ProfileVisibility>(
    initialUser.profileVisibility,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeFrame = getCosmeticByKey(progression.equippedFrame);
  const activeBg = getCosmeticByKey(progression.equippedBg);
  const winRate =
    profile.gamesPlayed > 0
      ? Math.round((profile.wins / profile.gamesPlayed) * 100)
      : 0;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          bio,
          avatarId,
          favoriteGame,
          profileVisibility: visibility,
        }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Could not update profile.");
        return;
      }

      setProfile(data.user);
      setUser(data.user);
      setFeedback("Profile saved!");
      setIsEditing(false);
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyPlayerId() {
    try {
      await navigator.clipboard.writeText(profile.playerId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Ignore clipboard errors if permission is denied
    }
  }

  function openEditor() {
    setUsername(profile.username);
    setBio(profile.bio);
    setAvatarId(profile.avatarId);
    setFavoriteGame(profile.favoriteGame);
    setVisibility(profile.profileVisibility);
    setError(null);
    setFeedback(null);
    setIsEditing(true);
  }

  if (isEditing) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Profile
        </button>

        {/* Edit Profile Form */}
        <Card>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Customize Profile
          </h1>
          <p className="mt-1 text-sm text-muted">
            You can change your display username anytime. Your Player ID (
            <span className="font-mono font-semibold text-ink">
              {profile.playerId}
            </span>
            ) stays permanent.
          </p>

          <form
            id="profile-edit-form"
            onSubmit={handleSave}
            className="mt-6 space-y-5"
          >
            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink">
                Choose Starter Avatar
              </span>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {STARTER_AVATARS.map((item) => {
                  const selected = avatarId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAvatarId(item.id)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-xs font-semibold transition-all ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-line bg-surface-soft/50 text-ink hover:border-primary/40"
                      }`}
                    >
                      <PlayerAvatar avatarId={item.id} size="md" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-username"
                  className="text-sm font-semibold text-ink"
                >
                  Display Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={24}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-favorite"
                  className="text-sm font-semibold text-ink"
                >
                  Favorite Game
                </label>
                <select
                  id="profile-favorite"
                  value={favoriteGame}
                  onChange={(e) => setFavoriteGame(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                >
                  <option value="Sudoku">Sudoku</option>
                  <option value="Connect Four">Connect Four</option>
                  <option value="Reaction Speed">Reaction Speed</option>
                  <option value="Color Splash">Color Splash (Upcoming)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="text-sm font-semibold text-ink"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={240}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell other players what games you love..."
                className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-visibility"
                className="text-sm font-semibold text-ink"
              >
                Profile Visibility (Default: Public)
              </label>
              <select
                id="profile-visibility"
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as ProfileVisibility)
                }
                className="w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none sm:max-w-xs"
              >
                <option value="public">Public (Everyone)</option>
                <option value="friends">Friends Only</option>
                <option value="private">Private</option>
              </select>
            </div>

          </form>
        </Card>

        <CosmeticWardrobe
          progression={progression}
          onProgressionChange={(next) => {
            setProgression(next);
            setUser({
              ...profile,
              equippedFrame: next.equippedFrame,
              equippedTitle: next.equippedTitle,
              equippedBg: next.equippedBg,
            });
          }}
        />

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pb-4">
          <Button
            type="submit"
            form="profile-edit-form"
            variant="primary"
            disabled={saving}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsEditing(false)}
            disabled={saving}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {feedback ? (
        <p className="rounded-2xl border border-secondary/40 bg-secondary/10 px-4 py-2.5 text-sm font-medium text-secondary">
          {feedback}
        </p>
      ) : null}

      {/* Identity Header Card */}
      <Card className={`p-4 sm:p-6 ${activeBg?.previewClass ?? ""}`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
            <PlayerAvatar
              avatarId={profile.avatarId}
              size="xl"
              frameKey={progression.equippedFrame}
              className={activeFrame?.previewClass ?? "ring-1 ring-line"}
            />
            <div className="min-w-0 w-full space-y-1.5">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h1 className="max-w-full break-words font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  {profile.username}
                </h1>
                <PlayerTitleTag title={progression.equippedTitle} />
                <button
                  type="button"
                  onClick={handleCopyPlayerId}
                  title="Click to copy Player ID"
                  aria-label={`Copy Player ID ${profile.playerId}`}
                  className="cursor-pointer rounded-full transition-transform hover:opacity-90 active:scale-95"
                >
                  <Badge tone="primary">
                    {profile.playerId}
                    {copiedId ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
                    )}
                  </Badge>
                </button>
              </div>
              <p className="text-sm text-muted">
                {profile.bio || "No bio yet — click Edit Profile to add one."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs text-muted sm:justify-start">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Joined {new Date(profile.createdAt).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  Visibility: {profile.profileVisibility}
                </span>
                {profile.emailVerified ? (
                  <Badge tone="secondary">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified
                  </Badge>
                ) : (
                  <Badge tone="amber">
                    <MailWarning className="h-3 w-3" aria-hidden="true" />
                    Email Unverified
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 justify-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openEditor}
              className="w-full sm:w-auto"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Profile
            </Button>
          </div>
        </div>
      </Card>

      {/* Core Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Games Played</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink">
            {profile.gamesPlayed}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Wins</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
            {profile.wins}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-muted">Losses</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink">
            {profile.losses}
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
            {profile.favoriteGame}
          </p>
        </Card>
      </div>

      {/* Progression & Achievements */}
      <ProgressionCard progression={progression} />
    </div>
  );
}
