"use client";

export type LudoColorKey = "red" | "green" | "yellow" | "blue";

export const LUDO_COLORS: Record<
  LudoColorKey,
  {
    name: string;
    fill: string;
    dark: string;
    light: string;
    ring: string;
    dot: string;
  }
> = {
  red: {
    name: "Red",
    fill: "#ef4444",
    dark: "#b91c1c",
    light: "#fee2e2",
    ring: "ring-red-400",
    dot: "bg-red-500",
  },
  green: {
    name: "Green",
    fill: "#22c55e",
    dark: "#15803d",
    light: "#dcfce7",
    ring: "ring-green-400",
    dot: "bg-green-500",
  },
  yellow: {
    name: "Yellow",
    fill: "#f59e0b",
    dark: "#b45309",
    light: "#fef3c7",
    ring: "ring-amber-400",
    dot: "bg-amber-500",
  },
  blue: {
    name: "Blue",
    fill: "#3b82f6",
    dark: "#1d4ed8",
    light: "#dbeafe",
    ring: "ring-blue-400",
    dot: "bg-blue-500",
  },
};

export const MAIN_TRACK_COORDS: [number, number][] = [
  // 0..4: Red arm top row (going right)
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  // 5..10: Top arm left col (going up; 8=[2,6] is star)
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  // 11: Top middle
  [0, 7],
  // 12..17: Top arm right col (going down; 13=[1,8] is Green start)
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  // 18..23: Right arm top row (going right; 21=[6,12] is star)
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  // 24: Right middle
  [7, 14],
  // 25..30: Right arm bottom row (going left; 26=[8,13] is Yellow start)
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  // 31..36: Bottom arm right col (going down; 34=[12,8] is star)
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  // 37: Bottom middle
  [14, 7],
  // 38..43: Bottom arm left col (going up; 39=[13,6] is Blue start)
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  // 44..49: Left arm bottom row (going left; 47=[8,2] is star)
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  // 50..51: Left middle & top-left corner
  [7, 0], [6, 0],
];

export const HOME_COLUMN_COORDS: Record<LudoColorKey, [number, number][]> = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  green: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  blue: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
};

export function LudoPawnSvg({
  color,
  className = "h-5 w-5",
}: {
  color: LudoColorKey;
  className?: string;
}) {
  const palette = LUDO_COLORS[color];
  return (
    <svg
      viewBox="0 0 36 44"
      className={`${className} select-none drop-shadow-sm`}
      aria-hidden="true"
    >
      <ellipse cx="18" cy="39" rx="11" ry="3.5" fill={palette.dark} />
      <path
        d="M10 37c1-7 3-13 5-17h6c2 4 4 10 5 17H10z"
        fill={palette.fill}
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle
        cx="18"
        cy="12"
        r="7.5"
        fill={palette.fill}
        stroke="#ffffff"
        strokeWidth="2"
      />
      <circle cx="15.5" cy="9.5" r="2" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[24, 24]],
  2: [[14, 14], [34, 34]],
  3: [[14, 14], [24, 24], [34, 34]],
  4: [[14, 14], [34, 14], [14, 34], [34, 34]],
  5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]],
  6: [[14, 12], [34, 12], [14, 24], [34, 24], [14, 36], [34, 36]],
};

export function LudoDiceFace({
  value,
  rolling = false,
}: {
  value: number;
  rolling?: boolean;
}) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white shadow-md transition-transform ${
        rolling ? "animate-spin" : ""
      }`}
    >
      <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
        {pips.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={value === 1 ? 5.2 : 3.8}
            fill={value === 1 ? "#ef4444" : "#1e293b"}
          />
        ))}
      </svg>
    </div>
  );
}
