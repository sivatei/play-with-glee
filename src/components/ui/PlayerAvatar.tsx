import { getAvatarById } from "@/types/auth";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-7 w-7",
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
  xl: "h-20 w-20",
};

function AvatarFrameOverlay({ frameKey }: { frameKey: string }) {
  switch (frameKey) {
    case "coral_glow":
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#FADCD4"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="#E7624A"
            strokeWidth="4"
          />
          <path
            d="M16 18 L18.5 24 L24.5 26.5 L18.5 29 L16 35 L13.5 29 L7.5 26.5 L13.5 24 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1.5"
          />
          <path
            d="M84 14 L86 19 L91 21 L86 23 L84 28 L82 23 L77 21 L82 19 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1.5"
          />
          <path
            d="M81 74 L83 79 L88 81 L83 83 L81 88 L79 83 L74 81 L79 79 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "mint_ring":
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#58C49B"
            strokeWidth="4.5"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 50 + Math.cos(rad) * 45;
            const cy = 50 + Math.sin(rad) * 45;
            return (
              <ellipse
                key={deg}
                cx={cx}
                cy={cy}
                rx="3.2"
                ry="5"
                transform={`rotate(${deg + 90} ${cx} ${cy})`}
                fill="#117854"
              />
            );
          })}
        </svg>
      );

    case "gold_crown":
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="44.5"
            fill="none"
            stroke="#EDA025"
            strokeWidth="5.5"
          />
          {[
            [50, 5.5],
            [94.5, 50],
            [50, 94.5],
            [5.5, 50],
          ].map(([cx, cy], idx) => (
            <polygon
              key={idx}
              points={`${cx},${cy - 5.5} ${cx + 5.5},${cy} ${cx},${cy + 5.5} ${cx - 5.5},${cy}`}
              fill="#FFF4DC"
              stroke="#7B4A08"
              strokeWidth="1.6"
            />
          ))}
        </svg>
      );

    case "season1_crest":
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="44.5"
            fill="none"
            stroke="#E7624A"
            strokeWidth="4.5"
          />
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="#F2BC4D"
            strokeWidth="2"
          />
          <polygon
            points="50,0 52.5,6 59,6.5 54,10.5 55.5,16.5 50,13 44.5,16.5 46,10.5 41,6.5 47.5,6"
            fill="#F2A926"
            stroke="#7B4A08"
            strokeWidth="1.2"
          />
          <circle cx="5.5" cy="50" r="3.2" fill="#F2A926" />
          <circle cx="94.5" cy="50" r="3.2" fill="#F2A926" />
          <rect x="33" y="84" width="34" height="14" rx="7" fill="#E7624A" />
          <text
            x="50"
            y="94.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10.5"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            S1
          </text>
        </svg>
      );

    default:
      return null;
  }
}

export function PlayerAvatar({
  avatarId,
  size = "md",
  className = "",
  frameKey,
}: {
  avatarId: string;
  size?: AvatarSize;
  className?: string;
  frameKey?: string;
}) {
  const avatar = getAvatarById(avatarId);
  const hasCustomFrame =
    frameKey && frameKey !== "none" && frameKey !== "default";

  return (
    <span
      role="img"
      aria-label={avatar.label}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${SIZE_CLASSES[size]} ${hasCustomFrame ? "" : className}`}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/avatars/${avatar.id}.png`}
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
        />
      </span>
      {hasCustomFrame ? <AvatarFrameOverlay frameKey={frameKey} /> : null}
    </span>
  );
}
