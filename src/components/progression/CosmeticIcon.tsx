export function CosmeticIcon({
  itemKey,
  className = "h-12 w-12",
}: {
  itemKey: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <CosmeticArt itemKey={itemKey} />
    </svg>
  );
}

function AvatarSilhouette() {
  return (
    <>
      <circle cx="32" cy="32" r="20" fill="#ECEBE7" />
      <circle cx="32" cy="26" r="7.5" fill="#B3B3B0" />
      <path
        d="M19 45 C19 37 45 37 45 45 L45 47 C41.5 50 37 51.5 32 51.5 C27 51.5 22.5 50 19 47 Z"
        fill="#B3B3B0"
      />
    </>
  );
}

function CosmeticArt({ itemKey }: { itemKey: string }) {
  switch (itemKey) {
    // Avatar Frames
    case "none":
      return (
        <>
          <AvatarSilhouette />
          <circle
            cx="32"
            cy="32"
            r="23.5"
            fill="none"
            stroke="#8C8C8A"
            strokeWidth="2.5"
          />
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="none"
            stroke="#C7C7C3"
            strokeWidth="1.5"
          />
        </>
      );

    case "coral_glow":
      return (
        <>
          <circle cx="32" cy="32" r="27" fill="#FADCD4" />
          <AvatarSilhouette />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="#E7624A"
            strokeWidth="3.5"
          />
          <path
            d="M14 14 L15.5 18 L19.5 19.5 L15.5 21 L14 25 L12.5 21 L8.5 19.5 L12.5 18 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1"
          />
          <path
            d="M49 12 L50.2 15.2 L53.4 16.4 L50.2 17.6 L49 20.8 L47.8 17.6 L44.6 16.4 L47.8 15.2 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1"
          />
          <path
            d="M47 44 L48.2 47.2 L51.4 48.4 L48.2 49.6 L47 52.8 L45.8 49.6 L42.6 48.4 L45.8 47.2 Z"
            fill="#FFFFFF"
            stroke="#E7624A"
            strokeWidth="1"
          />
        </>
      );

    case "mint_ring":
      return (
        <>
          <AvatarSilhouette />
          <circle
            cx="32"
            cy="32"
            r="22.5"
            fill="none"
            stroke="#58C49B"
            strokeWidth="3.5"
          />
          <circle
            cx="32"
            cy="32"
            r="19.5"
            fill="none"
            stroke="#B9EBD8"
            strokeWidth="1.5"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 32 + Math.cos(rad) * 23;
            const cy = 32 + Math.sin(rad) * 23;
            return (
              <ellipse
                key={deg}
                cx={cx}
                cy={cy}
                rx="2.3"
                ry="3.6"
                transform={`rotate(${deg + 90} ${cx} ${cy})`}
                fill="#117854"
              />
            );
          })}
        </>
      );

    case "gold_crown":
      return (
        <>
          <AvatarSilhouette />
          <circle
            cx="32"
            cy="32"
            r="22.5"
            fill="none"
            stroke="#EDA025"
            strokeWidth="4.5"
          />
          {[
            [32, 9.5],
            [54.5, 32],
            [32, 54.5],
            [9.5, 32],
          ].map(([cx, cy], idx) => (
            <polygon
              key={idx}
              points={`${cx},${cy - 4.2} ${cx + 4.2},${cy} ${cx},${cy + 4.2} ${cx - 4.2},${cy}`}
              fill="#FFF4DC"
              stroke="#7B4A08"
              strokeWidth="1.3"
            />
          ))}
        </>
      );

    case "season1_crest":
      return (
        <>
          <AvatarSilhouette />
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="#E7624A"
            strokeWidth="3.2"
          />
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="none"
            stroke="#F2BC4D"
            strokeWidth="1.8"
          />
          <polygon
            points="32,4.5 33.7,8.5 38,8.8 34.7,11.6 35.8,15.8 32,13.5 28.2,15.8 29.3,11.6 26,8.8 30.3,8.5"
            fill="#F2A926"
            stroke="#7B4A08"
            strokeWidth="1"
          />
          <circle cx="9" cy="32" r="2.2" fill="#F2A926" />
          <circle cx="55" cy="32" r="2.2" fill="#F2A926" />
          <rect x="21" y="49" width="22" height="10" rx="5" fill="#E7624A" />
          <text
            x="32"
            y="56.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            S1
          </text>
        </>
      );

    // Player Titles
    case "Newcomer":
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#DFF5EC" />
          <ellipse cx="32" cy="46" rx="10" ry="3.2" fill="#703A08" />
          <rect x="30.8" y="25" width="2.4" height="21" fill="#0E5B3F" />
          <path
            d="M32 34 C22 34 18 27 18 20 C25 20 31 24 32 34 Z"
            fill="#32B384"
          />
          <path
            d="M32 30 C33 20 39 16 47 16 C47 24 42 30 32 30 Z"
            fill="#148C61"
          />
        </>
      );

    case "Puzzle Solver":
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#FCEBE7" />
          <path
            d="M21 20 H27 C27 17.5 31 17.5 31 20 H38 V27 C40.5 27 40.5 32 38 32 V40 H31 C31 37.5 27 37.5 27 40 H21 V32 C23.5 32 23.5 27 21 27 Z"
            fill="#E7624A"
            stroke="#E7624A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="40.5" cy="29.5" r="3.5" fill="#E7624A" />
          <path
            d="M47 13 L48.5 16.5 L52 18 L48.5 19.5 L47 23 L45.5 19.5 L42 18 L45.5 16.5 Z"
            fill="#EDA025"
          />
        </>
      );

    case "Connect Ace":
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#E3F0FC" />
          <rect x="16" y="16" width="32" height="32" rx="5" fill="#134E9E" />
          <line
            x1="21"
            y1="43"
            x2="43"
            y2="21"
            stroke="#F2B43A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const isWin = r + c === 3;
              return (
                <circle
                  key={`${r}-${c}`}
                  cx={21 + c * 7.3}
                  cy={21 + r * 7.3}
                  r="2.6"
                  fill={isWin ? "#E7624A" : "#FFFFFF"}
                />
              );
            }),
          )}
        </>
      );

    case "Community Star":
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#FDF3E0" />
          <circle
            cx="32"
            cy="32"
            r="19"
            fill="none"
            stroke="#E7A336"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <polygon
            points="32,19 35.4,27 44,27.7 37.5,33.3 39.5,41.8 32,37.2 24.5,41.8 26.5,33.3 20,27.7 28.6,27"
            fill="#EDA025"
          />
          <circle cx="32" cy="13" r="3" fill="#E7624A" />
          <circle cx="15.5" cy="41.5" r="3" fill="#E7624A" />
          <circle cx="48.5" cy="41.5" r="3" fill="#E7624A" />
        </>
      );

    case "Season 1 Challenger":
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#EBE9FC" />
          <path
            d="M23 18 H41 V27 C41 32.5 37 36 32 36 C27 36 23 32.5 23 27 Z"
            fill="#EDA025"
          />
          <path
            d="M23 20 H18 C18 26 20 29 23 29"
            fill="none"
            stroke="#EDA025"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M41 20 H46 C46 26 44 29 41 29"
            fill="none"
            stroke="#EDA025"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="30" y="35" width="4" height="5" fill="#EDA025" />
          <rect x="25" y="39" width="14" height="3.5" rx="1.5" fill="#703A08" />
          <text
            x="32"
            y="29"
            textAnchor="middle"
            fill="#703A08"
            fontSize="9"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            1
          </text>
          <rect x="22" y="46" width="20" height="8" rx="4" fill="#4B47B8" />
          <text
            x="32"
            y="52.3"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="6.5"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            S1
          </text>
        </>
      );

    // Profile Backgrounds
    case "default":
      return (
        <>
          <rect
            x="6"
            y="6"
            width="52"
            height="52"
            rx="12"
            fill="#F7F6F2"
            stroke="#E2E1DC"
            strokeWidth="1.5"
          />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <circle
                key={`${r}-${c}`}
                cx={14 + c * 9}
                cy={14 + r * 9}
                r="1.1"
                fill="#D0CFC9"
              />
            )),
          )}
        </>
      );

    case "warm_sunset":
      return (
        <>
          <defs>
            <clipPath id="sunset-clip">
              <rect x="6" y="6" width="52" height="52" rx="12" />
            </clipPath>
          </defs>
          <g clipPath="url(#sunset-clip)">
            <rect x="6" y="6" width="52" height="18" fill="#F6C86E" />
            <rect x="6" y="24" width="52" height="15" fill="#EB8B6E" />
            <path d="M21 39 A11 11 0 0 1 43 39 Z" fill="#FBEBD2" />
            <rect x="6" y="39" width="52" height="19" fill="#D9582B" />
            <line
              x1="21"
              y1="44"
              x2="43"
              y2="44"
              stroke="#F6C86E"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="25"
              y1="49"
              x2="39"
              y2="49"
              stroke="#F6C86E"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="29"
              y1="54"
              x2="35"
              y2="54"
              stroke="#F6C86E"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </>
      );

    case "mint_breeze":
      return (
        <>
          <defs>
            <clipPath id="mint-clip">
              <rect x="6" y="6" width="52" height="52" rx="12" />
            </clipPath>
          </defs>
          <g clipPath="url(#mint-clip)">
            <rect x="6" y="6" width="52" height="52" fill="#DCF5EB" />
            <path
              d="M6 31 Q19 25 32 31 T58 31 V58 H6 Z"
              fill="#AEE6D2"
            />
            <path
              d="M6 39 Q19 33 32 39 T58 39 V58 H6 Z"
              fill="#6CD1AE"
            />
            <path
              d="M6 47 Q19 41 32 47 T58 47 V58 H6 Z"
              fill="#1C996E"
            />
            <path
              d="M14 15 H31 Q34 15 34 12"
              fill="none"
              stroke="#4CC199"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M25 21 H42 Q45 21 45 18"
              fill="none"
              stroke="#4CC199"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </>
      );

    default:
      return <circle cx="32" cy="32" r="24" fill="#ECEBE7" />;
  }
}
