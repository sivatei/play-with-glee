import type { ChessColor, PieceType } from "@/lib/games/chess";

export function ChessPieceSvg({
  type,
  color,
  className = "h-[78%] w-[78%]",
}: {
  type: PieceType;
  color: ChessColor;
  className?: string;
}) {
  const fill = color === "w" ? "#ffffff" : "#111827";
  const stroke = color === "w" ? "#1e293b" : "#e2e8f0";
  const accent = color === "w" ? "#334155" : "#cbd5e1";

  return (
    <svg
      viewBox="0 0 45 45"
      className={`${className} select-none drop-shadow-sm`}
      aria-hidden="true"
    >
      {type === "p" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="22.5" cy="13" r="5" />
          <path d="M16.5 21h12l-2 5h-8z" />
          <path d="M15 26h15c1 4 3 7 4 10H11c1-3 3-6 4-10z" />
          <rect x="10" y="36" width="25" height="4" rx="1.5" />
        </g>
      ) : null}

      {type === "r" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 9h4v4h5V9h5v4h5V9h4v8H11z" />
          <path d="M14 17h17l-2 15H16z" />
          <path d="M12 32h21v4H12z" />
          <rect x="9.5" y="36" width="26" height="4" rx="1.5" />
        </g>
      ) : null}

      {type === "n" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 36c1-6 3-10 6-13-3 1-6 0-8-2 0-4 3-9 7-12l2-3 4 3c5 1 9 6 9 14 0 5-2 9-4 13H14z" />
          <circle cx="19" cy="15" r="1.4" fill={accent} stroke="none" />
          <rect x="10" y="36" width="25" height="4" rx="1.5" />
        </g>
      ) : null}

      {type === "b" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="22.5" cy="7.5" r="2.5" />
          <path d="M22.5 10c-5 4-7.5 9.5-7.5 15 0 3.5 2 6.5 4.5 8h6c2.5-1.5 4.5-4.5 4.5-8 0-5.5-2.5-11-7.5-15z" />
          <path d="M19 18l7 7" stroke={accent} strokeWidth="2.2" />
          <path d="M14 33h17v3H14z" />
          <rect x="10" y="36" width="25" height="4" rx="1.5" />
        </g>
      ) : null}

      {type === "q" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="9" cy="13" r="2" />
          <circle cx="15.5" cy="9.5" r="2" />
          <circle cx="22.5" cy="8" r="2.2" />
          <circle cx="29.5" cy="9.5" r="2" />
          <circle cx="36" cy="13" r="2" />
          <path d="M10 15l4.5 14h16L35 15l-5.5 7-7-11-7 11z" />
          <path d="M13 29h19v4H13z" />
          <rect x="10" y="33" width="25" height="6" rx="1.5" />
        </g>
      ) : null}

      {type === "k" ? (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22.5 6v8M18.5 10h8" stroke={stroke} strokeWidth="2.4" />
          <path d="M14 19c2-3 5.5-4.5 8.5-4.5S29 16 31 19l-2.5 11h-12z" />
          <path d="M13 30h19v4H13z" />
          <rect x="10" y="34" width="25" height="5.5" rx="1.5" />
        </g>
      ) : null}
    </svg>
  );
}
