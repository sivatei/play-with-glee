export function TierBadgeIcon({
  tierName,
  className = "h-12 w-14",
}: {
  tierName: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 90"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <TierArt tierName={tierName} />
    </svg>
  );
}

function ShieldBase({
  outer,
  inner,
  highlight,
}: {
  outer: string;
  inner: string;
  highlight: string;
}) {
  return (
    <>
      <path
        d="M50 16 L74 24 V49 C74 65 62 76 50 82 C38 76 26 65 26 49 V24 Z"
        fill={outer}
      />
      <path
        d="M50 21 L69 27.5 V48.5 C69 61.5 59.5 70.5 50 76 C40.5 70.5 31 61.5 31 48.5 V27.5 Z"
        fill={inner}
      />
      <path
        d="M50 23.5 L66.5 29.2 V48 C66.5 59.5 58 67.5 50 72.5 C42 67.5 33.5 59.5 33.5 48 V29.2 Z"
        fill="none"
        stroke={highlight}
        strokeWidth="1.4"
        opacity="0.7"
      />
      <path
        d="M34.5 31 V45"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Top Star */}
      <polygon
        points="50,27 51.6,30.8 55.7,31.1 52.6,33.7 53.6,37.7 50,35.5 46.4,37.7 47.4,33.7 44.3,31.1 48.4,30.8"
        fill="#FFFFFF"
      />
    </>
  );
}

function Chevron({ y }: { y: number }) {
  return (
    <path
      d={`M41 ${y} L50 ${y + 8} L59 ${y}`}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Crown({ y = 4 }: { y?: number }) {
  return (
    <polygon
      points={`41,${y + 13} 39,${y + 3} 45,${y + 7} 50,${y} 55,${y + 7} 61,${y + 3} 59,${y + 13}`}
      fill="#F4C36A"
      stroke="#7B4A08"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  );
}

function TierArt({ tierName }: { tierName: string }) {
  switch (tierName) {
    case "Bronze":
      return (
        <>
          <ShieldBase outer="#7D4A21" inner="#C77F3B" highlight="#E5A567" />
          <Chevron y={47} />
        </>
      );

    case "Silver":
      return (
        <>
          {/* Wings */}
          <ellipse cx="20" cy="34" rx="11" ry="4" transform="rotate(-14 20 34)" fill="#B5C1CD" />
          <ellipse cx="18" cy="42" rx="10" ry="3.8" transform="rotate(-4 18 42)" fill="#B5C1CD" />
          <ellipse cx="80" cy="34" rx="11" ry="4" transform="rotate(14 80 34)" fill="#B5C1CD" />
          <ellipse cx="82" cy="42" rx="10" ry="3.8" transform="rotate(4 82 42)" fill="#B5C1CD" />
          <ShieldBase outer="#596675" inner="#B3BEC9" highlight="#DDE4EB" />
          <Chevron y={42} />
          <Chevron y={52} />
        </>
      );

    case "Gold":
      return (
        <>
          {/* Wings */}
          <ellipse cx="19" cy="34" rx="12" ry="4.5" transform="rotate(-18 19 34)" fill="#F7CA74" />
          <ellipse cx="16" cy="43" rx="11" ry="4.2" transform="rotate(-6 16 43)" fill="#F7CA74" />
          <ellipse cx="19" cy="52" rx="10" ry="4" transform="rotate(6 19 52)" fill="#F7CA74" />
          <ellipse cx="81" cy="34" rx="12" ry="4.5" transform="rotate(18 81 34)" fill="#F7CA74" />
          <ellipse cx="84" cy="43" rx="11" ry="4.2" transform="rotate(6 84 43)" fill="#F7CA74" />
          <ellipse cx="81" cy="52" rx="10" ry="4" transform="rotate(-6 81 52)" fill="#F7CA74" />
          <Crown y={3} />
          <ShieldBase outer="#8B5604" inner="#EA9E26" highlight="#F8CA76" />
          <Chevron y={40} />
          <Chevron y={49} />
          <Chevron y={58} />
        </>
      );

    case "Glee Master":
      return (
        <>
          {/* Periwinkle Wings */}
          <ellipse cx="20" cy="31" rx="12" ry="4.2" transform="rotate(-24 20 31)" fill="#ACA6F2" />
          <ellipse cx="16" cy="40" rx="11" ry="4" transform="rotate(-12 16 40)" fill="#ACA6F2" />
          <ellipse cx="16" cy="49" rx="11" ry="4" transform="rotate(2 16 49)" fill="#ACA6F2" />
          <ellipse cx="21" cy="57" rx="10" ry="3.8" transform="rotate(16 21 57)" fill="#ACA6F2" />
          <ellipse cx="80" cy="31" rx="12" ry="4.2" transform="rotate(24 80 31)" fill="#ACA6F2" />
          <ellipse cx="84" cy="40" rx="11" ry="4" transform="rotate(12 84 40)" fill="#ACA6F2" />
          <ellipse cx="84" cy="49" rx="11" ry="4" transform="rotate(-2 84 49)" fill="#ACA6F2" />
          <ellipse cx="79" cy="57" rx="10" ry="3.8" transform="rotate(-16 79 57)" fill="#ACA6F2" />

          {/* Crown */}
          <Crown y={5} />

          {/* Mint Sparkles */}
          <path
            d="M27 12 L28.5 16.5 L33 18 L28.5 19.5 L27 24 L25.5 19.5 L21 18 L25.5 16.5 Z"
            fill="#4CC8A0"
          />
          <path
            d="M73 14 L74.5 18.5 L79 20 L74.5 21.5 L73 26 L71.5 21.5 L67 20 L71.5 18.5 Z"
            fill="#4CC8A0"
          />

          {/* Faceted Diamond */}
          <polygon points="36,21 64,21 73,37 50,82 27,37" fill="#4E47B8" stroke="#211D64" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="36,21 64,21 58,37 42,37" fill="#C4BFFA" />
          <polygon points="36,21 42,37 27,37" fill="#9E97F0" />
          <polygon points="64,21 73,37 58,37" fill="#827BE6" />
          <polygon points="42,37 58,37 50,82" fill="#5D55CE" />
          <polygon points="27,37 42,37 50,82" fill="#736CE0" />
          <polygon points="58,37 73,37 50,82" fill="#38328E" />
        </>
      );

    default:
      return <ShieldBase outer="#7D4A21" inner="#C77F3B" highlight="#E5A567" />;
  }
}
