"use client";

export type SplashCardColor = "red" | "blue" | "green" | "amber";
export type SplashCardValue =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "Skip"
  | "Reverse"
  | "+2"
  | "Wild"
  | "Wild+4";

export interface SplashCardItem {
  id: string;
  color: SplashCardColor | "wild";
  value: SplashCardValue;
}

const COLOR_HEX: Record<
  SplashCardColor,
  { bg: string; text: string; dark: string }
> = {
  red: { bg: "#ef4444", text: "#dc2626", dark: "#b91c1c" },
  amber: { bg: "#f59e0b", text: "#d97706", dark: "#b45309" },
  green: { bg: "#22c55e", text: "#16a34a", dark: "#15803d" },
  blue: { bg: "#3b82f6", text: "#2563eb", dark: "#1d4ed8" },
};

function cornerLabel(value: SplashCardValue): string {
  if (value === "Skip") return "⊘";
  if (value === "Reverse") return "⇄";
  if (value === "Wild") return "W";
  if (value === "Wild+4") return "+4";
  return value;
}

export function ColorSplashCardBack({
  className = "h-28 w-20",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 border-white bg-[#171c3a] shadow-md select-none ${className}`}
    >
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <circle cx="14" cy="18" r="2.2" fill="#f59e0b" opacity="0.85" />
        <circle cx="65" cy="24" r="2" fill="#3b82f6" opacity="0.85" />
        <circle cx="16" cy="88" r="2" fill="#22c55e" opacity="0.85" />
        <circle cx="66" cy="92" r="2.4" fill="#ef4444" opacity="0.85" />
        {/* Scalloped coral splash */}
        <g fill="#f05a4f">
          <circle cx="40" cy="36" r="14" />
          <circle cx="27" cy="45" r="13" />
          <circle cx="53" cy="45" r="13" />
          <circle cx="28" cy="64" r="13" />
          <circle cx="52" cy="64" r="13" />
          <circle cx="40" cy="73" r="14" />
          <circle cx="40" cy="55" r="17" />
        </g>
        {!compact ? (
          <g fill="#ffffff" textAnchor="middle" fontWeight="900">
            <text x="40" y="52" fontSize="11">
              Color
            </text>
            <text x="40" y="65" fontSize="11">
              Splash
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export function ColorSplashCardFace({
  card,
  activeColor,
  className = "h-28 w-20",
}: {
  card: SplashCardItem;
  activeColor?: SplashCardColor;
  className?: string;
}) {
  const isWild = card.color === "wild";
  const palette = isWild
    ? activeColor
      ? COLOR_HEX[activeColor]
      : { bg: "#171c3a", text: "#171c3a", dark: "#0f172a" }
    : COLOR_HEX[card.color as SplashCardColor];
  const bgHex = isWild ? "#171c3a" : palette.bg;
  const corner = cornerLabel(card.value);

  return (
    <div
      style={{ backgroundColor: bgHex }}
      className={`relative overflow-hidden rounded-xl border-2 border-white shadow-md select-none ${className}`}
    >
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        {/* Subtle decorative dots */}
        <circle cx="16" cy="24" r="2" fill="#ffffff" opacity="0.45" />
        <circle cx="64" cy="20" r="2.2" fill="#ffffff" opacity="0.45" />
        <circle cx="15" cy="90" r="2.2" fill="#ffffff" opacity="0.45" />
        <circle cx="65" cy="88" r="2" fill="#ffffff" opacity="0.45" />

        {/* Top-left corner index */}
        <text
          x="8"
          y="16"
          fill="#ffffff"
          fontSize="12"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
        >
          {corner}
        </text>

        {/* Bottom-right corner index */}
        <g transform="rotate(180 40 56)">
          <text
            x="8"
            y="16"
            fill="#ffffff"
            fontSize="12"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            {corner}
          </text>
        </g>

        {/* Scalloped white splash center */}
        <g fill="#ffffff">
          <circle cx="40" cy="34" r="14" />
          <circle cx="26" cy="44" r="13" />
          <circle cx="54" cy="44" r="13" />
          <circle cx="27" cy="66" r="13" />
          <circle cx="53" cy="66" r="13" />
          <circle cx="40" cy="76" r="14" />
          <circle cx="40" cy="55" r="18" />
        </g>

        {/* Center symbol */}
        {card.value === "Wild" ? (
          <g transform="translate(40,55)">
            <ellipse cx="-8" cy="-7" rx="8" ry="6" transform="rotate(-35 -8 -7)" fill="#ef4444" />
            <ellipse cx="8" cy="-7" rx="8" ry="6" transform="rotate(35 8 -7)" fill="#3b82f6" />
            <ellipse cx="-8" cy="7" rx="8" ry="6" transform="rotate(35 -8 7)" fill="#f59e0b" />
            <ellipse cx="8" cy="7" rx="8" ry="6" transform="rotate(-35 8 7)" fill="#22c55e" />
            {activeColor ? (
              <circle cx="0" cy="0" r="5" fill={palette.bg} stroke="#ffffff" strokeWidth="2" />
            ) : null}
          </g>
        ) : card.value === "Wild+4" ? (
          <g transform="translate(40,55)">
            <rect x="-14" y="-12" width="11" height="16" rx="2" fill="#ef4444" transform="rotate(-12)" />
            <rect x="-6" y="-14" width="11" height="16" rx="2" fill="#3b82f6" transform="rotate(-4)" />
            <rect x="2" y="-12" width="11" height="16" rx="2" fill="#f59e0b" transform="rotate(6)" />
            <rect x="7" y="-9" width="11" height="16" rx="2" fill="#22c55e" transform="rotate(14)" />
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="13"
              fontWeight="900"
            >
              +4
            </text>
          </g>
        ) : card.value === "Skip" ? (
          <g transform="translate(40,55)" fill="none" stroke={palette.text} strokeWidth="5.5">
            <circle cx="0" cy="0" r="13" />
            <line x1="-9" y1="-9" x2="9" y2="9" />
          </g>
        ) : card.value === "Reverse" ? (
          <g transform="translate(40,55)" fill={palette.text}>
            <path d="M-12-4l14-10v6h9v6H2v6z" />
            <path d="M12 6L-2 16v-6h-9V4h13v-6z" />
          </g>
        ) : card.value === "+2" ? (
          <g transform="translate(40,55)">
            <rect
              x="-12"
              y="-13"
              width="13"
              height="18"
              rx="2.5"
              fill={palette.bg}
              stroke="#ffffff"
              strokeWidth="1.5"
              transform="rotate(-10)"
            />
            <rect
              x="-1"
              y="-9"
              width="13"
              height="18"
              rx="2.5"
              fill={palette.dark}
              stroke="#ffffff"
              strokeWidth="1.5"
              transform="rotate(8)"
            />
            <text
              x="0"
              y="19"
              textAnchor="middle"
              fill={palette.text}
              fontSize="12"
              fontWeight="900"
            >
              +2
            </text>
          </g>
        ) : (
          <text
            x="40"
            y="66"
            textAnchor="middle"
            fill={palette.text}
            fontSize="32"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            {card.value}
          </text>
        )}
      </svg>
    </div>
  );
}
