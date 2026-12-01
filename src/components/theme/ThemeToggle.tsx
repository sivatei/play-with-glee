"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-indigo" aria-hidden="true" />
      )}
      {showLabel ? (
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      ) : null}
    </button>
  );
}
