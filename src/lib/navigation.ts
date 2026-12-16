export interface NavItem {
  label: string;
  href: string;
}

/** Primary destinations shown at the top of the sidebar. */
export const MAIN_NAV: NavItem[] = [
  { label: "Games", href: "/" },
  { label: "Friends", href: "/friends" },
  { label: "Messages", href: "/messages" },
  { label: "Leaderboards", href: "/leaderboards" },
  { label: "Tournaments", href: "/tournaments" },
  { label: "Events", href: "/events" },
];

/** Account destinations shown at the bottom of the sidebar. */
export const ACCOUNT_NAV: NavItem[] = [
  { label: "Notifications", href: "/notifications" },
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
];
