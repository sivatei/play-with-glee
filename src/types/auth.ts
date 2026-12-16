export type ProfileVisibility = "public" | "friends" | "private";
export type UserRole = "player" | "moderator" | "admin";
export type AccountStatus = "active" | "muted" | "suspended";

export interface PublicUser {
  id: string;
  playerId: string;
  email: string;
  username: string;
  emailVerified: boolean;
  avatarId: string;
  bio: string;
  profileVisibility: ProfileVisibility;
  role: UserRole;
  accountStatus: AccountStatus;
  gamesPlayed: number;
  wins: number;
  losses: number;
  favoriteGame: string;
  equippedFrame?: string;
  equippedTitle?: string;
  equippedBg?: string;
  createdAt: string;
}

export type AvatarId =
  | "owl"
  | "cat"
  | "puppy"
  | "dragon"
  | "star"
  | "monkey"
  | "duck"
  | "sloth"
  | "turtle"
  | "smiley"
  | "ghost"
  | "alien"
  | "panda"
  | "penguin"
  | "frog";

export interface StarterAvatar {
  id: AvatarId;
  label: string;
  bgColor: string;
}

export const STARTER_AVATARS: StarterAvatar[] = [
  { id: "owl", label: "Owl", bgColor: "#B3B7F2" },
  { id: "cat", label: "Cat", bgColor: "#FCC97C" },
  { id: "puppy", label: "Puppy", bgColor: "#DCF4EE" },
  { id: "dragon", label: "Dragon", bgColor: "#F4C7B8" },
  { id: "star", label: "Star", bgColor: "#F9EFE0" },
  { id: "monkey", label: "Monkey", bgColor: "#F5C6D6" },
  { id: "duck", label: "Duck", bgColor: "#B7D6F7" },
  { id: "sloth", label: "Sloth", bgColor: "#D1D2D4" },
  { id: "turtle", label: "Sea turtle", bgColor: "#A9E4D5" },
  { id: "smiley", label: "Smiley face", bgColor: "#FCEAF3" },
  { id: "ghost", label: "Ghost", bgColor: "#241F54" },
  { id: "alien", label: "Alien", bgColor: "#57C2A3" },
  { id: "panda", label: "Panda", bgColor: "#EDEDED" },
  { id: "penguin", label: "Penguin", bgColor: "#80B3EA" },
  { id: "frog", label: "Frog", bgColor: "#C5DF9B" },
];

const LEGACY_AVATAR_MAP: Record<string, AvatarId> = {
  spark: "star",
  fox: "puppy",
  otter: "sloth",
  rocket: "alien",
};

export function normalizeAvatarId(avatarId: string): AvatarId {
  const mapped = LEGACY_AVATAR_MAP[avatarId] ?? avatarId;
  const found = STARTER_AVATARS.find((a) => a.id === mapped);
  return found ? found.id : "owl";
}

export function getAvatarById(avatarId: string): StarterAvatar {
  const id = normalizeAvatarId(avatarId);
  return (
    STARTER_AVATARS.find((avatar) => avatar.id === id) ?? STARTER_AVATARS[0]
  );
}
