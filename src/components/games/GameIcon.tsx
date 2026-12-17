type GameIconSize = "sm" | "md" | "lg" | "xl" | "tile";

const SIZE_CLASSES: Record<GameIconSize, string> = {
  sm: "h-12 w-12 rounded-2xl",
  md: "h-16 w-16 rounded-2xl",
  lg: "h-24 w-24 rounded-3xl",
  xl: "h-28 w-28 sm:h-32 sm:w-32 rounded-3xl",
  tile: "aspect-square w-full rounded-3xl",
};

const BG_BY_SLUG: Record<string, string> = {
  sudoku: "#DFF2E8",
  "connect-four": "#A9CCF2",
  "color-splash": "#F8E7EE",
  checkers: "#F5ECE0",
  chess: "#E5E3FA",
  "memory-match": "#EABAA2",
  ludo: "#DFECF9",
  "trivia-battles": "#F4CA7B",
  "reaction-speed": "#E4ECD9",
  "daily-word-guess": "#ECECEC",
};

function SoftAura() {
  return <circle cx="50" cy="50" r="34" fill="#FFFFFF" opacity="0.32" />;
}

function GameArt({ slug }: { slug: string }) {
  switch (slug) {
    case "sudoku":
      return (
        <>
          <SoftAura />
          {/* Rounded 3x3 grid */}
          <rect
            x="20"
            y="19"
            width="58"
            height="58"
            rx="8"
            fill="#FFFFFF"
            stroke="#164A36"
            strokeWidth="3.2"
          />
          <line x1="39.3" y1="19" x2="39.3" y2="77" stroke="#164A36" strokeWidth="1.8" />
          <line x1="58.6" y1="19" x2="58.6" y2="77" stroke="#164A36" strokeWidth="1.8" />
          <line x1="20" y1="38.3" x2="78" y2="38.3" stroke="#164A36" strokeWidth="1.8" />
          <line x1="20" y1="57.6" x2="78" y2="57.6" stroke="#164A36" strokeWidth="1.8" />
          <text x="29.5" y="33.5" textAnchor="middle" fill="#164A36" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
            5
          </text>
          <text x="68" y="33.5" textAnchor="middle" fill="#164A36" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
            7
          </text>
          <text x="49" y="53" textAnchor="middle" fill="#23966A" fontSize="15" fontWeight="800" fontFamily="system-ui, sans-serif">
            3
          </text>
          <text x="68" y="72.5" textAnchor="middle" fill="#164A36" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
            9
          </text>
          {/* Pencil pointing inward toward grid */}
          <g transform="translate(76 74) rotate(-45)">
            <polygon points="-4,-8 4,-8 0,-17" fill="#FCE2B6" />
            <polygon points="-1.5,-13.5 1.5,-13.5 0,-17" fill="#262626" />
            <rect x="-4" y="-8" width="8" height="20" rx="1" fill="#F4B23B" />
            <rect x="-4" y="11" width="8" height="5.5" rx="1.5" fill="#E87D93" />
          </g>
        </>
      );

    case "connect-four": {
      const cols = 7;
      const rows = 6;
      const filled: Record<string, string> = {
        "5-0": "#E54B3C",
        "5-1": "#F5B841",
        "5-2": "#E54B3C",
        "5-3": "#F5B841",
        "4-1": "#F5B841",
        "4-2": "#F5B841",
        "3-2": "#E54B3C",
      };
      return (
        <>
          <SoftAura />
          {/* Dropping disc */}
          <circle cx="62" cy="14" r="4.5" fill="#F5B841" />
          {/* Board 3D lip + face */}
          <rect x="13" y="25" width="74" height="59" rx="7" fill="#1E4480" />
          <rect x="13" y="22" width="74" height="58" rx="7" fill="#3163B2" />
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const cx = 20.5 + c * 9.8;
              const cy = 29 + r * 8.8;
              const color = filled[`${r}-${c}`] ?? "#EAF2FB";
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r="3.6" fill={color} />;
            }),
          )}
        </>
      );
    }

    case "color-splash":
      return (
        <>
          <SoftAura />
          <g transform="rotate(-20 42 56)">
            <rect x="26" y="26" width="28" height="44" rx="5" fill="#468BE3" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <g transform="rotate(-8 46 54)">
            <rect x="31" y="24" width="28" height="44" rx="5" fill="#F5B438" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <g transform="rotate(18 58 56)">
            <rect x="44" y="26" width="28" height="44" rx="5" fill="#639C34" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <g transform="rotate(6 52 52)">
            <rect x="37" y="24" width="30" height="46" rx="6" fill="#E45345" stroke="#FFFFFF" strokeWidth="2.8" />
            <ellipse cx="52" cy="47" rx="9" ry="14" transform="rotate(24 52 47)" fill="#FFFFFF" />
            <polygon
              points="52,39 54,44.5 59.5,45 55.2,48.5 56.6,54 52,50.8 47.4,54 48.8,48.5 44.5,45 50,44.5"
              fill="#E45345"
            />
          </g>
        </>
      );

    case "checkers": {
      const pieces: Record<string, string> = {
        "0-1": "#D9433B",
        "0-3": "#D9433B",
        "1-0": "#D9433B",
        "1-2": "#D9433B",
        "4-3": "#26282E",
        "5-0": "#26282E",
        "5-2": "#26282E",
      };
      return (
        <>
          <SoftAura />
          <rect x="15" y="15" width="70" height="70" rx="9" fill="#6B4223" />
          <rect x="20" y="20" width="60" height="60" rx="3" fill="#FFFFFF" />
          {[0, 1, 2, 3, 4, 5].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => {
              const isDark = (r + c) % 2 === 1;
              const x = 20 + c * 10;
              const y = 20 + r * 10;
              const piece = pieces[`${r}-${c}`];
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={x}
                    y={y}
                    width="10"
                    height="10"
                    fill={isDark ? "#87532B" : "#FAF5EE"}
                  />
                  {piece ? (
                    <>
                      <circle cx={x + 5} cy={y + 5} r="3.9" fill={piece} />
                      <circle
                        cx={x + 5}
                        cy={y + 5}
                        r="2.3"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="0.8"
                        opacity="0.6"
                      />
                    </>
                  ) : null}
                </g>
              );
            }),
          )}
        </>
      );
    }

    case "chess":
      return (
        <>
          <SoftAura />
          {/* 4x4 checkerboard */}
          <rect x="17" y="17" width="66" height="66" rx="10" fill="#48409A" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              if ((r + c) % 2 === 0) return null;
              const isCorner =
                (r === 0 && c === 3) || (r === 3 && c === 0);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={17 + c * 16.5}
                  y={17 + r * 16.5}
                  width="16.5"
                  height="16.5"
                  rx={isCorner ? 6 : 0}
                  fill="#C4C1EC"
                />
              );
            }),
          )}
          {/* Ground shadow */}
          <ellipse cx="50" cy="81" rx="21" ry="3.5" fill="#2A2468" opacity="0.35" />
          {/* White Chess Piece */}
          <g
            stroke="#2F287A"
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="#FFFFFF"
          >
            {/* Cross */}
            <line x1="50" y1="16" x2="50" y2="26" />
            <line x1="45.5" y1="20.5" x2="54.5" y2="20.5" />
            {/* Head orb */}
            <circle cx="50" cy="32.5" r="6.8" />
            {/* Collar */}
            <rect x="40" y="39" width="20" height="4.5" rx="2.25" />
            {/* Concave flared body */}
            <path d="M44.5 43.5 Q43 56 36.5 67.5 H63.5 Q57 56 55.5 43.5 Z" />
            {/* Stepped base */}
            <rect x="34" y="67.5" width="32" height="5" rx="2.5" />
            <rect x="31" y="72.5" width="38" height="6" rx="3" />
          </g>
        </>
      );

    case "memory-match":
      return (
        <>
          <SoftAura />
          {/* 4 purple card backs + 2 flipped white heart cards */}
          {[
            { x: 15, y: 21, flipped: false },
            { x: 39, y: 21, flipped: true },
            { x: 63, y: 21, flipped: false },
            { x: 15, y: 52, flipped: false },
            { x: 39, y: 52, flipped: false },
            { x: 63, y: 52, flipped: true },
          ].map((card, i) => (
            <g key={i}>
              {card.flipped ? (
                <>
                  <rect
                    x={card.x}
                    y={card.y}
                    width="21"
                    height="27"
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#D6D3F5"
                    strokeWidth="2"
                  />
                  <path
                    d={`M${card.x + 10.5} ${card.y + 19} C${card.x + 10.5} ${card.y + 19} ${card.x + 4.5} ${card.y + 14.5} ${card.x + 4.5} ${card.y + 11} C${card.x + 4.5} ${card.y + 9} ${card.x + 6.2} ${card.y + 7.5} ${card.x + 8} ${card.y + 7.5} C${card.x + 9.3} ${card.y + 7.5} ${card.x + 10.1} ${card.y + 8.3} ${card.x + 10.5} ${card.y + 9.2} C${card.x + 10.9} ${card.y + 8.3} ${card.x + 11.7} ${card.y + 7.5} ${card.x + 13} ${card.y + 7.5} C${card.x + 14.8} ${card.y + 7.5} ${card.x + 16.5} ${card.y + 9} ${card.x + 16.5} ${card.y + 11} C${card.x + 16.5} ${card.y + 14.5} ${card.x + 10.5} ${card.y + 19} ${card.x + 10.5} ${card.y + 19} Z`}
                    fill="#E54840"
                  />
                </>
              ) : (
                <>
                  <rect x={card.x} y={card.y} width="21" height="27" rx="5" fill="#7D75D6" />
                  <rect x={card.x + 3} y={card.y + 3} width="15" height="21" rx="3" fill="#A59EEB" />
                  <polygon
                    points={`${card.x + 10.5},${card.y + 9} ${card.x + 14.5},${card.y + 13.5} ${card.x + 10.5},${card.y + 18} ${card.x + 6.5},${card.y + 13.5}`}
                    fill="#645BC4"
                  />
                </>
              )}
            </g>
          ))}
          {/* Gold sparkles */}
          <path d="M84 12 L85.5 16 L89.5 17.5 L85.5 19 L84 23 L82.5 19 L78.5 17.5 L82.5 16 Z" fill="#F2B840" />
          <path d="M16 79 L17.3 82.5 L20.8 83.8 L17.3 85.1 L16 88.6 L14.7 85.1 L11.2 83.8 L14.7 82.5 Z" fill="#FFFFFF" opacity="0.85" />
        </>
      );

    case "ludo":
      return (
        <>
          <SoftAura />
          <rect x="15" y="15" width="70" height="70" rx="8" fill="#FFFFFF" stroke="#D2E1F0" strokeWidth="1.5" />
          {[
            { x: 15, y: 15, color: "#D9433B" },
            { x: 60, y: 15, color: "#2D8AE0" },
            { x: 15, y: 60, color: "#659C2B" },
            { x: 60, y: 60, color: "#F29D1D" },
          ].map((quad, idx) => (
            <g key={idx}>
              <rect x={quad.x} y={quad.y} width="25" height="25" rx="4" fill={quad.color} />
              <rect x={quad.x + 4.5} y={quad.y + 4.5} width="16" height="16" rx="3" fill="#FFFFFF" />
              <circle cx={quad.x + 12.5} cy={quad.y + 12.5} r="4.5" fill={quad.color} />
            </g>
          ))}
          {/* Center 4-color home */}
          <polygon points="40,40 60,40 50,50" fill="#2D8AE0" />
          <polygon points="60,40 60,60 50,50" fill="#F29D1D" />
          <polygon points="60,60 40,60 50,50" fill="#659C2B" />
          <polygon points="40,60 40,40 50,50" fill="#D9433B" />
        </>
      );

    case "trivia-battles":
      return (
        <>
          <SoftAura />
          {/* Blue ? bubble */}
          <rect x="16" y="21" width="44" height="33" rx="10" fill="#3182CE" />
          <polygon points="24,52 35,52 21,64" fill="#3182CE" />
          <text x="38" y="46" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">
            ?
          </text>
          {/* Coral ! bubble */}
          <rect x="40" y="44" width="44" height="32" rx="10" fill="#D95338" />
          <polygon points="63,75 74,75 78,86" fill="#D95338" />
          <text x="62" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">
            !
          </text>
          {/* Sparkles */}
          <path d="M77 16 L78.8 20.5 L83.3 22.3 L78.8 24.1 L77 28.6 L75.2 24.1 L70.7 22.3 L75.2 20.5 Z" fill="#FFFFFF" opacity="0.9" />
          <path d="M22 71 L23.5 74.5 L27 76 L23.5 77.5 L22 81 L20.5 77.5 L17 76 L20.5 74.5 Z" fill="#D95338" />
        </>
      );

    case "reaction-speed":
      return (
        <>
          <SoftAura />
          {/* Speed lines */}
          <line x1="9" y1="45" x2="17" y2="45" stroke="#B7C8A3" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="6" y1="54" x2="15" y2="54" stroke="#B7C8A3" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="10" y1="63" x2="18" y2="63" stroke="#B7C8A3" strokeWidth="2.5" strokeLinecap="round" />
          {/* Shadow */}
          <ellipse cx="52" cy="85" rx="18" ry="2.8" fill="#466B21" opacity="0.18" />
          {/* Top stem */}
          <rect x="46" y="13" width="12" height="6" rx="2" fill="#466B21" />
          <rect x="49.5" y="18" width="5" height="6" fill="#466B21" />
          {/* Dial */}
          <circle cx="52" cy="53" r="28" fill="#FFFFFF" stroke="#466B21" strokeWidth="4.5" />
          {/* Coral pie sector */}
          <path d="M52 53 L52 30 A23 23 0 0 1 70 39 Z" fill="#EA907F" opacity="0.65" />
          {/* Ticks */}
          <line x1="52" y1="30" x2="52" y2="34" stroke="#466B21" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="52" y1="72" x2="52" y2="76" stroke="#466B21" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="29" y1="53" x2="33" y2="53" stroke="#466B21" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="71" y1="53" x2="75" y2="53" stroke="#466B21" strokeWidth="2.5" strokeLinecap="round" />
          {/* Hand */}
          <line x1="52" y1="53" x2="67" y2="41" stroke="#466B21" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="52" cy="53" r="3.5" fill="#466B21" />
        </>
      );

    case "daily-word-guess": {
      const grid: { letter: string; color: string }[][] = [
        [
          { letter: "P", color: "#8C8C8C" },
          { letter: "L", color: "#8C8C8C" },
          { letter: "A", color: "#E5A02D" },
          { letter: "Y", color: "#8C8C8C" },
          { letter: "S", color: "#659C2B" },
        ],
        [
          { letter: "S", color: "#659C2B" },
          { letter: "L", color: "#E5A02D" },
          { letter: "I", color: "#659C2B" },
          { letter: "D", color: "#8C8C8C" },
          { letter: "E", color: "#659C2B" },
        ],
        [
          { letter: "S", color: "#659C2B" },
          { letter: "M", color: "#659C2B" },
          { letter: "I", color: "#659C2B" },
          { letter: "L", color: "#659C2B" },
          { letter: "E", color: "#659C2B" },
        ],
      ];
      return (
        <>
          <SoftAura />
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const x = 14 + c * 14.8;
              const y = 26 + r * 16.5;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={x} y={y} width="12.5" height="13.5" rx="2.8" fill={cell.color} />
                  <text
                    x={x + 6.25}
                    y={y + 10}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="system-ui, sans-serif"
                  >
                    {cell.letter}
                  </text>
                </g>
              );
            }),
          )}
        </>
      );
    }

    default:
      return <circle cx="50" cy="50" r="24" fill="#CBD5E1" />;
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
  const bg = BG_BY_SLUG[slug] ?? "#F1F5F9";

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
