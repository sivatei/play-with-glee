import { Crown, Puzzle, Sparkles, Sprout, Star, Zap } from "lucide-react";

const TITLE_STYLES: Record<
  string,
  {
    wrapper: string;
    icon: "sprout" | "puzzle" | "zap" | "star" | "crown" | "sparkles";
  }
> = {
  Newcomer: {
    wrapper: "bg-[#2F6F58] text-white border-[#245745]",
    icon: "sprout",
  },
  "Puzzle Solver": {
    wrapper: "bg-[#A84A4A] text-white border-[#8C3B3B]",
    icon: "puzzle",
  },
  "Connect Ace": {
    wrapper: "bg-[#37618F] text-white border-[#2B4D73]",
    icon: "zap",
  },
  "Community Star": {
    wrapper: "bg-[#9F6F24] text-white border-[#82591B]",
    icon: "star",
  },
  "Season 1 Challenger": {
    wrapper: "bg-[#4B448C] text-white border-[#3B3573]",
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
    wrapper: "bg-[#4C5570] text-white border-[#3C445C]",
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
