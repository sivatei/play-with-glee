type GameIconSize = "sm" | "md" | "lg" | "xl" | "tile";

const SIZE_CLASSES: Record<GameIconSize, string> = {
  sm: "h-12 w-12 rounded-2xl",
  md: "h-16 w-16 rounded-2xl",
  lg: "h-24 w-24 rounded-3xl",
  xl: "h-28 w-28 sm:h-32 sm:w-32 rounded-3xl",
  tile: "aspect-square w-full rounded-3xl",
};

const BG_BY_SLUG: Record<string, string> = {
  chess: "#E5E5FA",
  sudoku: "#DFF5EC",
  "connect-four": "#A9CEF5",
  checkers: "#FAECD7",
  "color-splash": "#FBE7ED",
  "memory-match": "#F8B999",
  ludo: "#E0EEF9",
  "reaction-speed": "#E8EFE1",
  "trivia-battles": "#F9C873",
  "daily-word-guess": "#EDEDED",
};

function GameArt({ slug }: { slug: string }) {
  switch (slug) {
    case "chess":
      return (
        <>
          {/* 4x4 checkerboard */}
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={14 + c * 18}
                y={14 + r * 18}
                width="18"
                height="18"
                fill={(r + c) % 2 === 0 ? "#38328C" : "#C4C5EC"}
              />
            )),
          )}
          {/* White King silhouette */}
          <line x1="50" y1="31" x2="50" y2="43" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="45" y1="36" x2="55" y2="36" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M42,46 L58,46 L56,52 L61,72 L39,72 L44,52 Z"
            fill="#FFFFFF"
            stroke="#241F54"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="35"
            y="72"
            width="30"
            height="7"
            rx="3.5"
            fill="#FFFFFF"
            stroke="#241F54"
            strokeWidth="2"
          />
        </>
      );
    case "sudoku":
      return (
        <>
          <rect
            x="14"
            y="14"
            width="72"
            height="72"
            fill="#FFFFFF"
            stroke="#163F34"
            strokeWidth="3"
          />
          <line x1="38" y1="14" x2="38" y2="86" stroke="#163F34" strokeWidth="2.2" />
          <line x1="62" y1="14" x2="62" y2="86" stroke="#163F34" strokeWidth="2.2" />
          <line x1="14" y1="38" x2="86" y2="38" stroke="#163F34" strokeWidth="2.2" />
          <line x1="14" y1="62" x2="86" y2="62" stroke="#163F34" strokeWidth="2.2" />
          <text x="26" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill="#163F34">5</text>
          <text x="74" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill="#163F34">7</text>
          <text x="50" y="56" textAnchor="middle" fontSize="15" fontWeight="700" fill="#163F34">3</text>
          <text x="74" y="80" textAnchor="middle" fontSize="15" fontWeight="700" fill="#163F34">9</text>
        </>
      );
    case "connect-four": {
      const discs: Record<string, string> = {
        "5-0": "#DE4436",
        "5-1": "#F5BE4E",
        "5-2": "#DE4436",
        "5-3": "#F5BE4E",
        "4-1": "#F5BE4E",
        "4-2": "#F5BE4E",
        "3-2": "#DE4436",
      };
      return (
        <>
          <rect x="10" y="21" width="80" height="66" rx="5" fill="#1A65A3" />
          {[0, 1, 2, 3, 4, 5].map((r) =>
            [0, 1, 2, 3, 4, 5, 6].map((c) => (
              <circle
                key={`${r}-${c}`}
                cx={17 + c * 11}
                cy={27.5 + r * 10.5}
                r="4.2"
                fill={discs[`${r}-${c}`] ?? "#E9F2FB"}
              />
            )),
          )}
        </>
      );
    }
    case "checkers": {
      const redPieces = new Set(["0-1", "0-3", "1-0"]);
      const blackPieces = new Set(["3-2", "4-0", "4-2"]);
      return (
        <>
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const x = 15 + c * 14;
              const y = 15 + r * 14;
              const dark = (r + c) % 2 === 1;
              const key = `${r}-${c}`;
              return (
                <g key={key}>
                  <rect
                    x={x}
                    y={y}
                    width="14"
                    height="14"
                    fill={dark ? "#7A3B0D" : "#FFFFFF"}
                  />
                  {redPieces.has(key) ? (
                    <circle cx={x + 7} cy={y + 7} r="5" fill="#DE4436" />
                  ) : null}
                  {blackPieces.has(key) ? (
                    <circle cx={x + 7} cy={y + 7} r="5" fill="#231F20" />
                  ) : null}
                </g>
              );
            }),
          )}
        </>
      );
    }
    case "color-splash":
      return (
        <>
          <rect
            x="30"
            y="21"
            width="40"
            height="58"
            rx="7"
            transform="rotate(-18 50 50)"
            fill="#669F2C"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <rect
            x="30"
            y="21"
            width="40"
            height="58"
            rx="7"
            transform="rotate(18 50 50)"
            fill="#2784C8"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <rect
            x="30"
            y="20"
            width="40"
            height="60"
            rx="7"
            fill="#DE4436"
            stroke="#FFFFFF"
            strokeWidth="2.8"
          />
          <ellipse
            cx="50"
            cy="50"
            rx="12"
            ry="20"
            transform="rotate(-24 50 50)"
            fill="#FFFFFF"
          />
        </>
      );
    case "memory-match":
      return (
        <>
          {[0, 1].map((r) =>
            [0, 1, 2].map((c) => {
              const x = 14 + c * 26;
              const y = 21 + r * 31;
              const flipped = (r === 0 && c === 1) || (r === 1 && c === 2);
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={x}
                    y={y}
                    width="20"
                    height="27"
                    rx="4.5"
                    fill={flipped ? "#FFFFFF" : "#514EA8"}
                    stroke={flipped ? "#B5B8EC" : "none"}
                    strokeWidth="1.5"
                  />
                  {flipped ? (
                    <circle cx={x + 10} cy={y + 13.5} r="4.5" fill="#DE4436" />
                  ) : (
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width="12"
                      height="19"
                      rx="2.5"
                      fill="#A3A6E4"
                    />
                  )}
                </g>
              );
            }),
          )}
        </>
      );
    case "ludo":
      return (
        <>
          <rect x="13" y="13" width="74" height="74" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
          {/* 4 colored home bases */}
          <rect x="13" y="13" width="27" height="27" fill="#DE4436" />
          <rect x="19" y="19" width="15" height="15" fill="#FFFFFF" />
          <circle cx="26.5" cy="26.5" r="3.8" fill="#DE4436" />

          <rect x="60" y="13" width="27" height="27" fill="#2784C8" />
          <rect x="66" y="19" width="15" height="15" fill="#FFFFFF" />
          <circle cx="73.5" cy="26.5" r="3.8" fill="#2784C8" />

          <rect x="13" y="60" width="27" height="27" fill="#639A27" />
          <rect x="19" y="66" width="15" height="15" fill="#FFFFFF" />
          <circle cx="26.5" cy="73.5" r="3.8" fill="#639A27" />

          <rect x="60" y="60" width="27" height="27" fill="#ED9B21" />
          <rect x="66" y="66" width="15" height="15" fill="#FFFFFF" />
          <circle cx="73.5" cy="73.5" r="3.8" fill="#ED9B21" />

          {/* Center finish */}
          <rect x="40" y="40" width="20" height="20" fill="#241F54" />
        </>
      );
    case "reaction-speed":
      return (
        <>
          <rect x="44" y="15" width="12" height="7" rx="1.5" fill="#3D6916" />
          <line x1="50" y1="22" x2="50" y2="27" stroke="#3D6916" strokeWidth="3.5" />
          <circle cx="50" cy="54" r="28" fill="#FFFFFF" stroke="#3D6916" strokeWidth="3.2" />
          <line x1="50" y1="30" x2="50" y2="34" stroke="#3D6916" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="74" x2="50" y2="78" stroke="#3D6916" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="26" y1="54" x2="30" y2="54" stroke="#3D6916" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="70" y1="54" x2="74" y2="54" stroke="#3D6916" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="3.2" fill="#231F20" />
          <line x1="50" y1="54" x2="66" y2="42" stroke="#231F20" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "trivia-battles":
      return (
        <>
          <rect x="14" y="21" width="46" height="33" rx="8" fill="#2784C8" />
          <polygon points="24,54 20,65 34,54" fill="#2784C8" />
          <text x="37" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FFFFFF">?</text>

          <rect x="38" y="44" width="48" height="33" rx="8" fill="#CF5029" />
          <polygon points="66,77 78,86 73,77" fill="#CF5029" />
          <text x="62" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FFFFFF">!</text>
        </>
      );
    case "daily-word-guess": {
      const colors = [
        ["#8A8A8A", "#ED9B21", "#8A8A8A", "#639A27", "#8A8A8A"],
        ["#8A8A8A", "#8A8A8A", "#639A27", "#8A8A8A", "#8A8A8A"],
        ["#639A27", "#639A27", "#8A8A8A", "#639A27", "#639A27"],
        ["#639A27", "#639A27", "#639A27", "#639A27", "#639A27"],
      ];
      return (
        <>
          {colors.map((row, r) =>
            row.map((color, c) => (
              <rect
                key={`${r}-${c}`}
                x={14 + c * 15}
                y={19 + r * 16}
                width="12"
                height="13"
                rx="2.5"
                fill={color}
              />
            )),
          )}
        </>
      );
    }
    default:
      return <circle cx="50" cy="50" r="24" fill="#FF6B4A" />;
  }
}

export function GameIcon({
  slug,
  size = "md",
  className = "",
}: {
  slug: string;
  size?: GameIconSize;
  className?: string;
}) {
  const bg = BG_BY_SLUG[slug] ?? "#F3EFE6";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <GameArt slug={slug} />
      </svg>
    </span>
  );
}
