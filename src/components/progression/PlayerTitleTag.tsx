import { Crown, Puzzle, Sparkles, Sprout, Star, Zap } from "lucide-react";

const TITLE_STYLES: Record<
  string,
  {
    wrapper: string;
    icon: "sprout" | "puzzle" | "zap" | "star" | "crown" | "sparkles";
  }
> = {
  Newcomer: {
    wrapper:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    icon: "sprout",
  },
  "Puzzle Solver": {
    wrapper:
      "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/35",
    icon: "puzzle",
  },
  "Connect Ace": {
    wrapper:
      "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/35",
    icon: "zap",
  },
  "Community Star": {
    wrapper:
      "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40",
    icon: "star",
  },
  "Season 1 Challenger": {
    wrapper:
      "bg-violet-500/14 text-violet-700 dark:text-violet-300 border-violet-500/40",
    icon: "crown",
  },
};

function TitleIcon({
  icon,
}: {
  icon: "sprout" | "puzzle" | "zap" | "star" | "crown" | "sparkles";
}) {
  const cls = "h-3.5 w-3.5 shrink-0";
  switch (icon) {
    case "sprout":
      return <Sprout className={cls} aria-hidden="true" />;
    case "puzzle":
      return <Puzzle className={cls} aria-hidden="true" />;
    case "zap":
      return <Zap className={cls} aria-hidden="true" />;
    case "star":
      return <Star className={cls} aria-hidden="true" />;
    case "crown":
      return <Crown className={cls} aria-hidden="true" />;
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}

export function PlayerTitleTag({ title }: { title: string }) {
  const style = TITLE_STYLES[title] ?? {
    wrapper:
      "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
    icon: "sparkles" as const,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-extrabold tracking-wide select-none ${style.wrapper}`}
    >
      <TitleIcon icon={style.icon} />
      {title}
    </span>
  );
}
