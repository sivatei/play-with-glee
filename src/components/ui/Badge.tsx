import type { ReactNode } from "react";

type BadgeTone = "neutral" | "primary" | "secondary" | "amber" | "indigo";

// Flat, restrained game-HUD label: neutral surface with a crisp colored
// left accent bar so it reads as an in-game tag without looking like a button.
const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-soft/80 text-muted border-line border-l-muted/50",
  primary: "bg-surface-soft/80 text-ink border-line border-l-primary",
  secondary: "bg-surface-soft/80 text-ink border-line border-l-secondary",
  amber: "bg-surface-soft/80 text-ink border-line border-l-amber",
  indigo: "bg-surface-soft/80 text-ink border-line border-l-indigo",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-l-[3px] px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase select-none ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
