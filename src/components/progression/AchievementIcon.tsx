interface MedalPalette {
  outer: string;
  inner: string;
  ribbon: string;
  ringHighlight: string;
}

const PALETTES: Record<string, MedalPalette> = {
  first_victory: {
    outer: "#8E5805",
    inner: "#EB9F26",
    ribbon: "#E05B35",
    ringHighlight: "#F7CA74",
  },
  puzzle_solver: {
    outer: "#7C1F3E",
    inner: "#C8426D",
    ribbon: "#8B3452",
    ringHighlight: "#E48AA7",
  },
  five_matches: {
    outer: "#352F88",
    inner: "#726ADD",
    ribbon: "#3A348D",
    ringHighlight: "#ABA5F0",
  },
  unstoppable_3: {
    outer: "#7B240B",
    inner: "#D8502B",
    ribbon: "#6F2A16",
    ringHighlight: "#EC957D",
  },
  social_player: {
    outer: "#06563C",
    inner: "#17926A",
    ribbon: "#0D4E39",
    ringHighlight: "#70C9AC",
  },
};

export function AchievementIcon({
  achievementKey,
  className = "h-12 w-12",
}: {
  achievementKey: string;
  className?: string;
}) {
  const palette = PALETTES[achievementKey] ?? PALETTES.first_victory;

  return (
    <svg
      viewBox="0 0 64 72"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Left & Right Ribbons */}
      <polygon
        points="21,47 30,50 24,69 20,64 14,67"
        fill={palette.ribbon}
      />
      <polygon
        points="43,47 34,50 40,69 44,64 50,67"
        fill={palette.ribbon}
      />

      {/* Medal Base */}
      <circle cx="32" cy="29" r="24" fill={palette.outer} />
      <circle cx="32" cy="29" r="20" fill={palette.inner} />
      <circle
        cx="32"
        cy="29"
        r="18"
        fill="none"
        stroke={palette.ringHighlight}
        strokeWidth="1.2"
        opacity="0.7"
      />
      {/* Glossy top-left shine */}
      <path
        d="M17 22 A17 17 0 0 1 28 12"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.8"
      />

      {/* Center Symbol */}
      <AchievementSymbol achievementKey={achievementKey} innerColor={palette.inner} />
    </svg>
  );
}

function AchievementSymbol({
  achievementKey,
  innerColor,
}: {
  achievementKey: string;
  innerColor: string;
}) {
  switch (achievementKey) {
    case "first_victory":
      return (
        <>
          <path
            d="M23 19 H41 V27 C41 32.5 37 36 32 36 C27 36 23 32.5 23 27 Z"
            fill="#FFFFFF"
          />
          <path
            d="M23 20.5 H18.5 C18.5 26 20.5 28.5 23 28.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M41 20.5 H45.5 C45.5 26 43.5 28.5 41 28.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="30" y="35" width="4" height="4.5" fill="#FFFFFF" />
          <rect x="25.5" y="39" width="13" height="3" rx="1.5" fill="#FFFFFF" />
          <polygon
            points="32,22 33.2,24.8 36.2,25 33.9,27 34.6,29.9 32,28.3 29.4,29.9 30.1,27 27.8,25 30.8,24.8"
            fill={innerColor}
          />
        </>
      );

    case "puzzle_solver":
      return (
        <>
          <path
            d="M31 19 C24.5 19 20 23.5 20 29 C20 34.5 24.5 38.5 30.5 38.5 V19 Z"
            fill="#FFFFFF"
          />
          <path
            d="M33 19 C39.5 19 44 23.5 44 29 C44 34.5 39.5 38.5 33.5 38.5 V19 Z"
            fill="#FFFFFF"
          />
          <rect x="30" y="37" width="4" height="5" rx="2" fill="#FFFFFF" />
          <path
            d="M24 25 C26.5 25 28 26.5 28 28.5 M23 32 C25.5 32 27.5 30.5 28 29"
            fill="none"
            stroke={innerColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M40 25 C37.5 25 36 26.5 36 28.5 M41 32 C38.5 32 36.5 30.5 36 29"
            fill="none"
            stroke={innerColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      );

    case "five_matches":
      return (
        <>
          <rect x="17.5" y="21.5" width="29" height="15" rx="7.5" fill="#FFFFFF" />
          {/* D-pad */}
          <rect x="22" y="26" width="2.2" height="6" rx="1" fill={innerColor} />
          <rect x="20.1" y="27.9" width="6" height="2.2" rx="1" fill={innerColor} />
          {/* Cute face */}
          <circle cx="29.8" cy="26.8" r="1" fill={innerColor} />
          <circle cx="34.2" cy="26.8" r="1" fill={innerColor} />
          <path
            d="M29.8 29.5 Q32 31.8 34.2 29.5"
            fill="none"
            stroke={innerColor}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Action buttons */}
          <circle cx="40" cy="25.8" r="1.4" fill="#F2B43A" />
          <circle cx="42.6" cy="28.4" r="1.4" fill="#E7624A" />
          <circle cx="40" cy="31" r="1.4" fill="#32B384" />
          <circle cx="37.4" cy="28.4" r="1.4" fill="#3B82F6" />
        </>
      );

    case "unstoppable_3":
      return (
        <>
          <path
            d="M33 16 C37 22 41 26.5 41 32 C41 37.5 37 41.5 32 41.5 C27 41.5 23 37.5 23 32 C23 27 26.5 23.5 29 20 C29.2 23 31 24 31.8 22.5 C32.6 21 32.5 18 33 16 Z"
            fill="#FFFFFF"
          />
          <path
            d="M32.5 27 C34.8 30 36.2 32.2 36.2 34.8 C36.2 37.5 34.3 39.5 32 39.5 C29.7 39.5 27.8 37.5 27.8 34.8 C27.8 32 29.8 29.8 32.5 27 Z"
            fill="#FAD48B"
          />
        </>
      );

    case "social_player":
      return (
        <>
          {/* Left white bubble with heart */}
          <rect x="18" y="19" width="18" height="13" rx="6" fill="#FFFFFF" />
          <polygon points="22,31 27,31 22,36" fill="#FFFFFF" />
          <path
            d="M27 28.5 C27 28.5 23.5 26 23.5 23.8 C23.5 22.6 24.4 21.8 25.4 21.8 C26.2 21.8 26.8 22.3 27 22.9 C27.2 22.3 27.8 21.8 28.6 21.8 C29.6 21.8 30.5 22.6 30.5 23.8 C30.5 26 27 28.5 27 28.5 Z"
            fill={innerColor}
          />
          {/* Right mint bubble with 3 dots */}
          <rect x="28" y="26" width="18" height="13" rx="6" fill="#9EE2CC" />
          <polygon points="39,38 43,38 43,42" fill="#9EE2CC" />
          <circle cx="33.5" cy="32.5" r="1.3" fill="#0A4F3A" />
          <circle cx="37" cy="32.5" r="1.3" fill="#0A4F3A" />
          <circle cx="40.5" cy="32.5" r="1.3" fill="#0A4F3A" />
        </>
      );

    default:
      return null;
  }
}
