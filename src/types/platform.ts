export type NavPlacement = "primary" | "secondary";

export interface NavItem {
  label: string;
  href: string;
  description: string;
  placement: NavPlacement;
  milestone: string;
}

export interface GameCategoryPreview {
  id: string;
  name: string;
  description: string;
  examples: string[];
  accent: "primary" | "secondary" | "amber" | "indigo";
}

export interface StarterGamePreview {
  slug: string;
  title: string;
  category: string;
  description: string;
  modes: string[];
  playersLabel: string;
  targetMilestone: string;
  statusLabel: string;
  accent: "primary" | "secondary" | "indigo";
}
