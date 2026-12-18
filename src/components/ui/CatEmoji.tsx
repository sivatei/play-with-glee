"use client";

import { Fragment } from "react";

export type CatEmojiId =
  | "happy"
  | "laughing"
  | "love"
  | "cool"
  | "wow"
  | "crying"
  | "angry"
  | "sleepy"
  | "surprised"
  | "wink"
  | "thinking"
  | "party";

export interface CatEmojiDef {
  id: CatEmojiId;
  label: string;
  token: `:cat_${CatEmojiId}:`;
}

export const CAT_EMOJIS: CatEmojiDef[] = [
  { id: "happy", label: "Happy", token: ":cat_happy:" },
  { id: "laughing", label: "Laughing", token: ":cat_laughing:" },
  { id: "love", label: "Love", token: ":cat_love:" },
  { id: "cool", label: "Cool", token: ":cat_cool:" },
  { id: "wow", label: "Wow", token: ":cat_wow:" },
  { id: "crying", label: "Crying", token: ":cat_crying:" },
  { id: "angry", label: "Angry", token: ":cat_angry:" },
  { id: "sleepy", label: "Sleepy", token: ":cat_sleepy:" },
  { id: "surprised", label: "Surprised", token: ":cat_surprised:" },
  { id: "wink", label: "Wink", token: ":cat_wink:" },
  { id: "thinking", label: "Thinking", token: ":cat_thinking:" },
  { id: "party", label: "Party", token: ":cat_party:" },
];

const VALID_IDS = new Set<string>(CAT_EMOJIS.map((e) => e.id));

export function CatEmoji({
  id,
  size = "sm",
  className = "",
}: {
  id: CatEmojiId;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "xs"
      ? "h-4 w-4"
      : size === "sm"
        ? "h-6 w-6"
        : size === "md"
          ? "h-8 w-8"
          : "h-10 w-10";

  const isAngry = id === "angry";
  const headFill = isAngry ? "#de4331" : "#f39d7c";
  const earInner = isAngry ? "#f06a5a" : "#f7beaa";
  const stripeFill = isAngry ? "#a82419" : "#c86442";
  const navy = "#1e1b4b";

  return (
    <svg
      viewBox="0 0 64 64"
      className={`inline-block shrink-0 align-middle select-none ${sizeClass} ${className}`}
      role="img"
      aria-label={id}
    >
      {/* Party Hat */}
      {id === "party" ? (
        <g>
          <polygon points="32,2 24,20 40,20" fill="#7c7ce6" />
          <polygon points="27.5,11 36.5,11 38,15 26,15" fill="#fbbf24" />
          <circle cx="32" cy="3" r="2.2" fill="#fbbf24" />
          {/* Confetti */}
          <rect x="11" y="10" width="4" height="2" rx="1" fill="#fbbf24" transform="rotate(-25 11 10)" />
          <rect x="49" y="11" width="4" height="2" rx="1" fill="#34d399" transform="rotate(20 49 11)" />
          <circle cx="13" cy="20" r="1.5" fill="#60a5fa" />
          <rect x="50" y="21" width="4" height="2" rx="1" fill="#f87171" transform="rotate(-15 50 21)" />
        </g>
      ) : null}

      {/* Ears */}
      <polygon points="14,32 16,13 28,23" fill={headFill} />
      <polygon points="17,28 18,17 25,23" fill={earInner} />
      <polygon points="50,32 48,13 36,23" fill={headFill} />
      <polygon points="47,28 46,17 39,23" fill={earInner} />

      {/* Head */}
      <ellipse cx="32" cy="37" rx="20" ry="16" fill={headFill} />

      {/* Forehead stripes */}
      <rect x="27" y="21.5" width="2" height="6" rx="1" fill={stripeFill} />
      <rect x="31" y="21" width="2" height="7" rx="1" fill={stripeFill} />
      <rect x="35" y="21.5" width="2" height="6" rx="1" fill={stripeFill} />

      {/* Cheek stripes */}
      <rect x="12" y="34" width="4" height="1.8" rx="0.9" fill={stripeFill} />
      <rect x="11.5" y="38" width="4.5" height="1.8" rx="0.9" fill={stripeFill} />
      <rect x="48" y="34" width="4" height="1.8" rx="0.9" fill={stripeFill} />
      <rect x="48" y="38" width="4.5" height="1.8" rx="0.9" fill={stripeFill} />

      {/* Outer whiskers */}
      <path d="M5 39l8 1.5M5 45l8-1.5" stroke={navy} strokeWidth="2" strokeLinecap="round" />
      <path d="M59 39l-8 1.5M59 45l-8-1.5" stroke={navy} strokeWidth="2" strokeLinecap="round" />

      {/* Rosy cheeks */}
      {!isAngry ? (
        <>
          <circle cx="19" cy="41" r="2.6" fill="#fbcfe8" opacity="0.85" />
          <circle cx="45" cy="41" r="2.6" fill="#fbcfe8" opacity="0.85" />
        </>
      ) : null}

      {/* Nose */}
      <polygon points="30,39 34,39 32,41.5" fill={isAngry ? "#7f1d1d" : "#ec4899"} />

      {/* Expressions */}
      {id === "happy" ? (
        <g>
          <path d="M20 35c1.5-3 4.5-3 6 0M38 35c1.5-3 4.5-3 6 0" fill="none" stroke={navy} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M27 43c1.5 2 3.5 2 5 0 1.5 2 3.5 2 5 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : null}

      {id === "laughing" ? (
        <g>
          <path d="M19 32l6 3-6 3M45 32l-6 3 6 3" fill="none" stroke={navy} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26 42h12c0 5-2.5 8-6 8s-6-3-6-8z" fill="#581c3a" />
          <ellipse cx="32" cy="48" rx="3.5" ry="1.8" fill="#ec4899" />
          <path d="M15 38c-2 2-2 4 0 4s2-2 0-4zM49 38c2 2 2 4 0 4s-2-2 0-4z" fill="#60a5fa" />
        </g>
      ) : null}

      {id === "love" ? (
        <g>
          <path d="M23 36.5l-3.2-3a2 2 0 013-2.6l.2.2.2-.2a2 2 0 013 2.6L23 36.5z" fill="#e11d48" />
          <path d="M41 36.5l-3.2-3a2 2 0 013-2.6l.2.2.2-.2a2 2 0 013 2.6L41 36.5z" fill="#e11d48" />
          <path d="M28 43.5c2 2 6 2 8 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M53 18l-2-1.8a1.3 1.3 0 011.9-1.7l.1.1.1-.1a1.3 1.3 0 011.9 1.7L53 18z" fill="#e11d48" />
        </g>
      ) : null}

      {id === "cool" ? (
        <g>
          <path d="M15 31h34" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="17" y="30" width="12" height="9" rx="3" fill="#0f172a" />
          <rect x="35" y="30" width="12" height="9" rx="3" fill="#0f172a" />
          <path d="M20 32l3 5M38 32l3 5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M28 44c2.5 2 5.5 2 8 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : null}

      {id === "wow" ? (
        <g>
          <polygon points="23,29 24.4,32.5 28,32.7 25.2,35 26.1,38.5 23,36.5 19.9,38.5 20.8,35 18,32.7 21.6,32.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.9" />
          <polygon points="41,29 42.4,32.5 46,32.7 43.2,35 44.1,38.5 41,36.5 37.9,38.5 38.8,35 36,32.7 39.6,32.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.9" />
          <path d="M27 43h10c0 4-2 6.5-5 6.5s-5-2.5-5-6.5z" fill="#581c3a" />
          <polygon points="10,18 11,21 14,22 11,23 10,26 9,23 6,22 9,21" fill="#facc15" />
          <polygon points="54,19 55,21.5 57.5,22.5 55,23.5 54,26 53,23.5 50.5,22.5 53,21.5" fill="#facc15" />
        </g>
      ) : null}

      {id === "crying" ? (
        <g>
          <path d="M18 30l7-2M46 30l-7-2" stroke={navy} strokeWidth="2" strokeLinecap="round" />
          <circle cx="23" cy="35" r="2.6" fill={navy} />
          <circle cx="41" cy="35" r="2.6" fill={navy} />
          <circle cx="22.3" cy="34.2" r="0.9" fill="#ffffff" />
          <circle cx="40.3" cy="34.2" r="0.9" fill="#ffffff" />
          <path d="M28 46c2-2.2 6-2.2 8 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21 38c-2 4-2 7 0 7s2-3 0-7zM43 38c-2 4-2 7 0 7s2-3 0-7z" fill="#60a5fa" />
        </g>
      ) : null}

      {id === "angry" ? (
        <g>
          <path d="M18 29l9 4M46 29l-9 4" stroke={navy} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="23" cy="35.5" r="2.2" fill={navy} />
          <circle cx="41" cy="35.5" r="2.2" fill={navy} />
          <rect x="25" y="43" width="14" height="5.5" rx="2" fill="#ffffff" stroke={navy} strokeWidth="1.5" />
          <path d="M25 45.7h14M29.5 43v5.5M34.5 43v5.5" stroke={navy} strokeWidth="1.2" />
          <polygon points="52,13 54,18 59,20 54,22 52,27 50,22 45,20 50,18" fill="#dc2626" />
        </g>
      ) : null}

      {id === "sleepy" ? (
        <g>
          <path d="M19 34c2 2 5 2 7 0M38 34c2 2 5 2 7 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="45" rx="2" ry="2.6" fill={navy} />
          <circle cx="37" cy="43" r="3.4" fill="#bae6fd" stroke="#60a5fa" strokeWidth="1.2" />
          <text x="48" y="23" fontSize="8" fontWeight="800" fill="#6366f1">z</text>
          <text x="53" y="16" fontSize="11" fontWeight="800" fill="#6366f1">Z</text>
        </g>
      ) : null}

      {id === "surprised" ? (
        <g>
          <path d="M18 28c2.5-2 6.5-2 9 0M37 28c2.5-2 6.5-2 9 0" fill="none" stroke={navy} strokeWidth="2" strokeLinecap="round" />
          <circle cx="23" cy="34.5" r="4.2" fill="#ffffff" stroke={navy} strokeWidth="1.8" />
          <circle cx="23" cy="34.5" r="1.8" fill={navy} />
          <circle cx="41" cy="34.5" r="4.2" fill="#ffffff" stroke={navy} strokeWidth="1.8" />
          <circle cx="41" cy="34.5" r="1.8" fill={navy} />
          <ellipse cx="32" cy="45.5" rx="2.8" ry="3.8" fill="#581c3a" />
          <path d="M54 14v8M54 25v1.8" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : null}

      {id === "wink" ? (
        <g>
          <circle cx="23" cy="35" r="2.5" fill={navy} />
          <circle cx="22.3" cy="34.2" r="0.8" fill="#ffffff" />
          <path d="M38 35c1.5-3 4.5-3 6 0" fill="none" stroke={navy} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M27 43c3 3 7 3 10 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M31 45v3.5a2.5 2.5 0 005 0V45z" fill="#f472b6" stroke={navy} strokeWidth="1.2" />
          <polygon points="49,25 50,27.5 52.5,28.5 50,29.5 49,32 48,29.5 45.5,28.5 48,27.5" fill="#facc15" />
        </g>
      ) : null}

      {id === "thinking" ? (
        <g>
          <path d="M18 30c2-1.5 5-1.5 7 0M38 29h6" fill="none" stroke={navy} strokeWidth="2" strokeLinecap="round" />
          <circle cx="23" cy="35" r="2.3" fill={navy} />
          <circle cx="41" cy="35" r="2.3" fill={navy} />
          <path d="M28 45c3-1 6-1 8 0" fill="none" stroke={navy} strokeWidth="2.2" strokeLinecap="round" />
          {/* Paw on chin */}
          <ellipse cx="40" cy="50" rx="5" ry="3.5" fill="#f7beaa" stroke={stripeFill} strokeWidth="1.4" />
          {/* Thought bubble */}
          <circle cx="48" cy="21" r="1.5" fill="#c7d2fe" />
          <ellipse cx="54" cy="13" rx="6.5" ry="5" fill="#e0e7ff" />
          <text x="51.8" y="16" fontSize="8.5" fontWeight="800" fill="#4f46e5">?</text>
        </g>
      ) : null}

      {id === "party" ? (
        <g>
          <path d="M20 35c1.5-3 4.5-3 6 0M38 35c1.5-3 4.5-3 6 0" fill="none" stroke={navy} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M27 42.5h10c0 4.5-2 7-5 7s-5-2.5-5-7z" fill="#581c3a" />
        </g>
      ) : null}
    </svg>
  );
}

/**
 * Renders text containing `:cat_<id>:` tokens as inline CatEmoji stickers.
 */
export function RichChatText({
  text,
  emojiSize = "sm",
}: {
  text: string;
  emojiSize?: "xs" | "sm" | "md";
}) {
  const parts = text.split(/(:cat_[a-z]+:)/g);
  const onlyCatEmojis =
    parts.filter((p) => p.trim().length > 0).length > 0 &&
    parts
      .filter((p) => p.trim().length > 0)
      .every((p) => {
        const m = /^:cat_([a-z]+):$/.exec(p);
        return m !== null && VALID_IDS.has(m[1]);
      });

  const resolvedSize =
    onlyCatEmojis && emojiSize === "sm" ? "md" : emojiSize;

  return (
    <span className="inline-flex flex-wrap items-center gap-1 break-words">
      {parts.map((part, idx) => {
        const match = /^:cat_([a-z]+):$/.exec(part);
        if (match && VALID_IDS.has(match[1])) {
          return (
            <CatEmoji
              key={idx}
              id={match[1] as CatEmojiId}
              size={resolvedSize}
            />
          );
        }
        return part ? <Fragment key={idx}>{part}</Fragment> : null;
      })}
    </span>
  );
}
