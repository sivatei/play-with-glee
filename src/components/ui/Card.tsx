import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({
  children,
  className = "",
  interactive = false,
}: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-line bg-surface p-6 glee-card-shadow ${
        interactive
          ? "transition-all duration-200 hover:-translate-y-1 hover:border-primary/40"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
