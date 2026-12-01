import type { ReactNode } from "react";

type BadgeTone = "neutral" | "primary" | "secondary" | "amber" | "indigo";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-soft text-muted border-line",
  primary: "bg-primary/12 text-primary border-primary/25",
  secondary: "bg-secondary/12 text-secondary border-secondary/25",
  amber: "bg-amber/15 text-amber border-amber/30",
  indigo: "bg-indigo/12 text-indigo border-indigo/25",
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
