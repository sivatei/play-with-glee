import { NavItem } from "@/types/platform";

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Home",
    href: "/",
    description: "Platform overview, featured games, and community highlights.",
    placement: "primary",
    milestone: "Milestone 1",
  },
  {
    label: "Games",
    href: "/games",
    description: "Browse games across all four categories.",
    placement: "primary",
    milestone: "Milestone 3",
  },
  {
    label: "Private Rooms",
    href: "/rooms",
    description: "Create or join a friend room using a room code.",
    placement: "primary",
    milestone: "Milestone 5",
  },
  {
    label: "Matchmaking",
    href: "/matchmaking",
    description: "Find random opponents for supported multiplayer games.",
    placement: "primary",
    milestone: "Milestone 5",
  },
  {
    label: "Leaderboards",
    href: "/leaderboards",
    description: "Global, weekly, friends, and game-specific rankings.",
    placement: "primary",
    milestone: "Milestone 7 (V2)",
  },
  {
    label: "Friends",
    href: "/friends",
    description: "Friends list, requests, online status, and recently played with.",
    placement: "secondary",
    milestone: "Milestone 6 (V2)",
  },
  {
    label: "Messages",
    href: "/messages",
    description: "Private 1-on-1 conversations with friends.",
    placement: "secondary",
    milestone: "Milestone 6 (V2)",
  },
  {
    label: "Notifications",
    href: "/notifications",
    description: "Room invites, friend requests, and unlocked achievements.",
    placement: "secondary",
    milestone: "Milestone 6 (V2)",
  },
  {
    label: "Profile",
    href: "/profile",
    description: "Your gaming identity, stats, achievements, and cosmetics.",
    placement: "secondary",
    milestone: "Milestone 2",
  },
  {
    label: "Settings",
    href: "/settings",
    description: "Theme preferences, account controls, and privacy settings.",
    placement: "secondary",
    milestone: "Milestone 1 / 2",
  },
];
