export function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Left & Right Whiskers */}
      <line
        x1="6"
        y1="52"
        x2="21"
        y2="55"
        stroke="#211A59"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="6"
        y1="62"
        x2="21"
        y2="60"
        stroke="#211A59"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="94"
        y1="52"
        x2="79"
        y2="55"
        stroke="#211A59"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="94"
        y1="62"
        x2="79"
        y2="60"
        stroke="#211A59"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Ears */}
      <polygon points="22,38 22,12 42,27" fill="#F09572" />
      <polygon points="26,34 26,18 37,27" fill="#F6B8AE" />
      <polygon points="78,38 78,12 58,27" fill="#F09572" />
      <polygon points="74,34 74,18 63,27" fill="#F6B8AE" />

      {/* Cat Head */}
      <ellipse cx="50" cy="48" rx="31" ry="26" fill="#F09572" />

      {/* Forehead Stripes */}
      <line
        x1="43"
        y1="24"
        x2="43"
        y2="33"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="50"
        y1="23"
        x2="50"
        y2="34"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="57"
        y1="24"
        x2="57"
        y2="33"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Cheek Stripes */}
      <line
        x1="17"
        y1="47"
        x2="25"
        y2="47"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="17"
        y1="53"
        x2="24"
        y2="53"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="83"
        y1="47"
        x2="75"
        y2="47"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="83"
        y1="53"
        x2="76"
        y2="53"
        stroke="#D86838"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Happy Eyes */}
      <path
        d="M32 45 Q37 37 42 45"
        fill="none"
        stroke="#211A59"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M58 45 Q63 37 68 45"
        fill="none"
        stroke="#211A59"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Rosy Cheeks */}
      <circle cx="30" cy="54" r="4.2" fill="#F8C4C2" />
      <circle cx="70" cy="54" r="4.2" fill="#F8C4C2" />

      {/* Nose & Mouth */}
      <polygon points="47,51 53,51 50,55" fill="#E77694" />
      <path
        d="M42 57 Q46 61 50 56 Q54 61 58 57"
        fill="none"
        stroke="#211A59"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Blue-Purple Gamepad */}
      <rect x="27" y="67" width="46" height="22" rx="11" fill="#5048B8" />
      {/* D-pad */}
      <rect x="35" y="74" width="3" height="8" rx="1" fill="#FFFFFF" />
      <rect x="32.5" y="76.5" width="8" height="3" rx="1" fill="#FFFFFF" />
      {/* Action Buttons */}
      <circle cx="62" cy="74" r="2.2" fill="#F5BA5D" />
      <circle cx="66.5" cy="78" r="2.2" fill="#F07358" />
      <circle cx="62" cy="82" r="2.2" fill="#32B384" />
      <circle cx="57.5" cy="78" r="2.2" fill="#5CA8F2" />

      {/* Cat Paws holding Gamepad */}
      <ellipse cx="36" cy="68" rx="6" ry="3.8" fill="#F09572" />
      <ellipse cx="64" cy="68" rx="6" ry="3.8" fill="#F09572" />
    </svg>
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark className={compact ? "h-9 w-9" : "h-10 w-10"} />
      <span
        className={`font-display leading-tight font-extrabold text-ink ${
          compact ? "text-base" : "text-lg"
        }`}
      >
        Play With{" "}
        <span className="text-[#E76B4B] dark:text-[#F5BA5D]">Glee</span>
      </span>
    </span>
  );
}
