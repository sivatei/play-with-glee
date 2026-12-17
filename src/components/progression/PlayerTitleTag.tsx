import { Crown, Puzzle, Sparkles, Sprout, Star, Zap } from "lucide-react";

const TITLE_STYLES: Record<
  string,
  {
    wrapper: string;
    icon: "sprout" | "puzzle" | "zap" | "star" | "crown" | "sparkles";
  }
> = {
  Newcomer: {
    wrapper: "bg-emerald-600 text-white border-emerald-700",
    icon: "sprout",
  },
  "Puzzle Solver": {
    wrapper: "bg-rose-600 text-white border-rose-700",
    icon: "puzzle",
  },
  "Connect Ace": {
    wrapper: "bg-sky-600 text-white border-sky-700",
    icon: "zap",
  },
  "Community Star": {
    wrapper: "bg-amber-500 text-white border-amber-600",
    icon: "star",
  },
  "Season 1 Challenger": {
    wrapper: "bg-violet-600 text-white border-violet-700",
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
    wrapper: "bg-indigo-600 text-white border-indigo-700",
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
