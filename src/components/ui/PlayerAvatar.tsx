import { getAvatarById, type AvatarId } from "@/types/auth";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-7 w-7",
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
  xl: "h-20 w-20",
};

function AvatarArt({ id }: { id: AvatarId }) {
  switch (id) {
    case "owl":
      return (
        <>
          <polygon points="28,34 32,16 44,28" fill="#8C6747" />
          <polygon points="72,34 68,16 56,28" fill="#8C6747" />
          <ellipse cx="50" cy="54" rx="28" ry="30" fill="#8C6747" />
          <ellipse cx="50" cy="66" rx="18" ry="15" fill="#B59373" />
          <circle cx="38" cy="44" r="10.5" fill="#FFFFFF" />
          <circle cx="62" cy="44" r="10.5" fill="#FFFFFF" />
          <circle cx="39" cy="44" r="4.5" fill="#231F20" />
          <circle cx="61" cy="44" r="4.5" fill="#231F20" />
          <polygon points="45,51 55,51 50,60" fill="#F6A623" />
        </>
      );
    case "cat":
      return (
        <>
          <polygon points="24,42 26,18 44,32" fill="#8E9093" />
          <polygon points="76,42 74,18 56,32" fill="#8E9093" />
          <ellipse cx="50" cy="54" rx="27" ry="23" fill="#8E9093" />
          <ellipse cx="39" cy="50" rx="4" ry="6.5" fill="#28A38C" />
          <ellipse cx="61" cy="50" rx="4" ry="6.5" fill="#28A38C" />
          <ellipse cx="39" cy="50" rx="1.4" ry="4.5" fill="#231F20" />
          <ellipse cx="61" cy="50" rx="1.4" ry="4.5" fill="#231F20" />
          <polygon points="46,57 54,57 50,62" fill="#F29EB1" />
          <line x1="25" y1="58" x2="40" y2="60" stroke="#333333" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="25" y1="64" x2="40" y2="63" stroke="#333333" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="75" y1="58" x2="60" y2="60" stroke="#333333" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="75" y1="64" x2="60" y2="63" stroke="#333333" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "puppy":
      return (
        <>
          <ellipse cx="24" cy="52" rx="8" ry="18" transform="rotate(14 24 52)" fill="#633D1E" />
          <ellipse cx="76" cy="52" rx="8" ry="18" transform="rotate(-14 76 52)" fill="#633D1E" />
          <circle cx="50" cy="52" r="24" fill="#C99663" />
          <circle cx="40" cy="47" r="4" fill="#2B1A0E" />
          <circle cx="60" cy="47" r="4" fill="#2B1A0E" />
          <ellipse cx="50" cy="56" rx="5.5" ry="4" fill="#2B1A0E" />
          <path d="M46,64 C46,72 54,72 54,64 Z" fill="#F29EB1" />
        </>
      );
    case "dragon":
      return (
        <>
          <polygon points="34,30 37,16 44,26" fill="#4A7A1D" />
          <polygon points="46,26 50,13 54,26" fill="#4A7A1D" />
          <polygon points="56,26 63,16 66,30" fill="#4A7A1D" />
          <circle cx="50" cy="52" r="26" fill="#639A27" />
          <circle cx="38" cy="44" r="6.5" fill="#FAD28C" />
          <circle cx="62" cy="44" r="6.5" fill="#FAD28C" />
          <circle cx="38" cy="44" r="3" fill="#231F20" />
          <circle cx="62" cy="44" r="3" fill="#231F20" />
          <ellipse cx="50" cy="60" rx="14" ry="9" fill="#9AC45E" />
          <circle cx="45" cy="58" r="2" fill="#231F20" />
          <circle cx="55" cy="58" r="2" fill="#231F20" />
          <path d="M42,68 Q50,74 58,68" fill="none" stroke="#231F20" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case "star":
      return (
        <>
          <polygon
            points="50,15 59,38 84,39 64,55 71,79 50,65 29,79 36,55 16,39 41,38"
            fill="#ED9B21"
          />
          <circle cx="42" cy="47" r="2.6" fill="#231F20" />
          <circle cx="58" cy="47" r="2.6" fill="#231F20" />
          <path d="M44,54 Q50,59 56,54" fill="none" stroke="#231F20" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "monkey":
      return (
        <>
          <circle cx="22" cy="48" r="9" fill="#966E4E" />
          <circle cx="22" cy="48" r="5" fill="#F9E5C9" />
          <circle cx="78" cy="48" r="9" fill="#966E4E" />
          <circle cx="78" cy="48" r="5" fill="#F9E5C9" />
          <circle cx="50" cy="51" r="25" fill="#966E4E" />
          <ellipse cx="42" cy="46" rx="9" ry="10" fill="#F9E5C9" />
          <ellipse cx="58" cy="46" rx="9" ry="10" fill="#F9E5C9" />
          <ellipse cx="50" cy="60" rx="17" ry="12" fill="#F9E5C9" />
          <circle cx="42" cy="46" r="3.6" fill="#231F20" />
          <circle cx="58" cy="46" r="3.6" fill="#231F20" />
          <path d="M43,61 Q50,67 57,61" fill="none" stroke="#3E2A1E" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case "duck":
      return (
        <>
          <ellipse cx="52" cy="64" rx="22" ry="15" fill="#F7BA00" />
          <ellipse cx="48" cy="65" rx="13" ry="8" fill="#E39D00" />
          <circle cx="46" cy="40" r="17" fill="#FFD426" />
          <polygon points="61,38 78,42 61,47" fill="#F58220" />
          <circle cx="52" cy="36" r="3.2" fill="#231F20" />
          <circle cx="53" cy="35" r="1" fill="#FFFFFF" />
        </>
      );
    case "sloth":
      return (
        <>
          <circle cx="50" cy="51" r="26" fill="#B59F8E" />
          <ellipse cx="50" cy="54" rx="20" ry="17" fill="#EFE4D6" />
          <ellipse cx="38" cy="50" rx="7" ry="9" transform="rotate(-18 38 50)" fill="#7A6555" />
          <ellipse cx="62" cy="50" rx="7" ry="9" transform="rotate(18 62 50)" fill="#7A6555" />
          <circle cx="38" cy="50" r="3" fill="#231F20" />
          <circle cx="62" cy="50" r="3" fill="#231F20" />
          <ellipse cx="50" cy="57" rx="3.2" ry="2.2" fill="#231F20" />
          <path d="M43,63 Q50,67 57,63" fill="none" stroke="#3E2A1E" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "turtle":
      return (
        <>
          <ellipse cx="30" cy="42" rx="12" ry="5" transform="rotate(-25 30 42)" fill="#4BB597" />
          <ellipse cx="70" cy="42" rx="12" ry="5" transform="rotate(25 70 42)" fill="#4BB597" />
          <ellipse cx="34" cy="70" rx="9" ry="4.5" transform="rotate(-35 34 70)" fill="#4BB597" />
          <ellipse cx="66" cy="70" rx="9" ry="4.5" transform="rotate(35 66 70)" fill="#4BB597" />
          <circle cx="50" cy="28" r="9.5" fill="#497A1A" />
          <circle cx="46.5" cy="25.5" r="1.8" fill="#1F2421" />
          <circle cx="53.5" cy="25.5" r="1.8" fill="#1F2421" />
          <ellipse cx="50" cy="56" rx="20" ry="22" fill="#3D6916" />
          <circle cx="50" cy="55" r="7" fill="#639A27" />
          <circle cx="40" cy="46" r="4.5" fill="#639A27" />
          <circle cx="60" cy="46" r="4.5" fill="#639A27" />
          <circle cx="40" cy="64" r="4.5" fill="#639A27" />
          <circle cx="60" cy="64" r="4.5" fill="#639A27" />
        </>
      );
    case "smiley":
      return (
        <>
          <circle cx="50" cy="50" r="28" fill="#F8CB77" />
          <ellipse cx="40" cy="42" rx="3.2" ry="5" fill="#4A2E14" />
          <ellipse cx="60" cy="42" rx="3.2" ry="5" fill="#4A2E14" />
          <path d="M35,55 Q50,71 65,55" fill="none" stroke="#4A2E14" strokeWidth="4.2" strokeLinecap="round" />
        </>
      );
    case "ghost":
      return (
        <>
          <path
            d="M30,78 L30,44 C30,28 39,20 50,20 C61,20 70,28 70,44 L70,78 L62,71 L54,78 L46,71 L38,78 Z"
            fill="#FFFFFF"
          />
          <circle cx="42" cy="44" r="3.8" fill="#241F54" />
          <circle cx="58" cy="44" r="3.8" fill="#241F54" />
          <ellipse cx="50" cy="56" rx="4.5" ry="5.5" fill="#241F54" />
        </>
      );
    case "alien":
      return (
        <>
          <line x1="40" y1="30" x2="34" y2="16" stroke="#80B74B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="60" y1="30" x2="66" y2="16" stroke="#80B74B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="34" cy="15" r="3.5" fill="#F58220" />
          <circle cx="66" cy="15" r="3.5" fill="#F58220" />
          <ellipse cx="50" cy="53" rx="23" ry="25" fill="#80B74B" />
          <ellipse cx="40" cy="48" rx="5.5" ry="8.5" fill="#1F2421" />
          <ellipse cx="60" cy="48" rx="5.5" ry="8.5" fill="#1F2421" />
          <path d="M44,65 Q50,69 56,65" fill="none" stroke="#1F2421" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case "panda":
      return (
        <>
          <circle cx="29" cy="30" r="9.5" fill="#231F20" />
          <circle cx="71" cy="30" r="9.5" fill="#231F20" />
          <circle cx="50" cy="53" r="24" fill="#FFFFFF" stroke="#CCCCCC" strokeWidth="1.5" />
          <ellipse cx="40" cy="49" rx="6.5" ry="8.5" transform="rotate(-18 40 49)" fill="#231F20" />
          <ellipse cx="60" cy="49" rx="6.5" ry="8.5" transform="rotate(18 60 49)" fill="#231F20" />
          <circle cx="41" cy="48" r="2.2" fill="#FFFFFF" />
          <circle cx="59" cy="48" r="2.2" fill="#FFFFFF" />
          <ellipse cx="50" cy="59" rx="3.5" ry="2.4" fill="#231F20" />
          <path d="M45,65 Q50,69 55,65" fill="none" stroke="#231F20" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "penguin":
      return (
        <>
          <ellipse cx="42" cy="76" rx="7" ry="3.5" fill="#F6A623" />
          <ellipse cx="58" cy="76" rx="7" ry="3.5" fill="#F6A623" />
          <ellipse cx="50" cy="51" rx="21" ry="26" fill="#231F20" />
          <ellipse cx="50" cy="55" rx="14" ry="18" fill="#FFFFFF" />
          <circle cx="42" cy="37" r="4.5" fill="#FFFFFF" />
          <circle cx="58" cy="37" r="4.5" fill="#FFFFFF" />
          <circle cx="42.5" cy="37" r="2" fill="#231F20" />
          <circle cx="57.5" cy="37" r="2" fill="#231F20" />
          <polygon points="44,44 56,44 50,53" fill="#F6A623" />
        </>
      );
    case "frog":
      return (
        <>
          <circle cx="35" cy="34" r="10" fill="#5D9225" />
          <circle cx="65" cy="34" r="10" fill="#5D9225" />
          <circle cx="35" cy="34" r="6.5" fill="#FFFFFF" />
          <circle cx="65" cy="34" r="6.5" fill="#FFFFFF" />
          <circle cx="35" cy="34" r="3" fill="#231F20" />
          <circle cx="65" cy="34" r="3" fill="#231F20" />
          <ellipse cx="50" cy="56" rx="26" ry="20" fill="#5D9225" />
          <circle cx="33" cy="57" r="2.8" fill="#F29EB1" />
          <circle cx="67" cy="57" r="2.8" fill="#F29EB1" />
          <path d="M35,58 Q50,70 65,58" fill="none" stroke="#231F20" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
  }
}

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
      <span
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: avatar.bgColor }}
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          aria-hidden="true"
        >
          <AvatarArt id={avatar.id} />
        </svg>
      </span>
      {hasCustomFrame ? <AvatarFrameOverlay frameKey={frameKey} /> : null}
    </span>
  );
}
