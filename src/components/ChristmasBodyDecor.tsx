interface ChristmasBodyDecorProps {
  variant: "light-section" | "dark-section";
}

export function ChristmasBodyDecor({ variant }: ChristmasBodyDecorProps) {
  if (variant === "light-section") {
    return (
      <>
        {/* Delicate Pine & Red Holly Corner Sprig (Top-Right) */}
        <svg
          className="pointer-events-none absolute -right-1.5 -top-1.5 z-0 w-[115px] opacity-55 sm:w-[175px] sm:opacity-80"
          viewBox="0 0 180 120"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M180 0 Q135 28 96 22 M180 12 Q145 50 108 58 M165 0 Q120 42 74 44"
            stroke="#14533c"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.65"
          />
          <g stroke="#1a6b4e" strokeWidth="1.8" strokeLinecap="round" opacity="0.55">
            <path d="M150 14 L138 4 M142 18 L130 28 M124 22 L114 10 M116 24 L106 36 M152 30 L166 42 M138 40 L126 52 M122 48 L112 62 M98 34 L84 26 M88 40 L76 52" />
          </g>
          <circle cx="148" cy="24" r="4.2" fill="#c82838" opacity="0.85" />
          <circle cx="156" cy="29" r="3.8" fill="#dc2626" opacity="0.85" />
          <circle cx="146" cy="33" r="3.5" fill="#9f1239" opacity="0.85" />
          <circle cx="118" cy="40" r="2.8" fill="#d9ae4b" opacity="0.9" />
          <circle cx="94" cy="24" r="2.2" fill="#d9ae4b" opacity="0.75" />
        </svg>

        {/* Delicate Pine & Holly Corner Sprig (Bottom-Left) */}
        <svg
          className="pointer-events-none absolute -bottom-2 -left-2 z-0 w-[105px] opacity-50 sm:w-[165px] sm:opacity-75"
          viewBox="0 0 170 110"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 110 Q48 76 92 86 M0 96 Q42 58 84 48"
            stroke="#14533c"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <g stroke="#1a6b4e" strokeWidth="1.6" strokeLinecap="round" opacity="0.48">
            <path d="M24 94 L34 104 M36 86 L28 74 M52 84 L62 96 M64 78 L58 66 M30 76 L20 64 M50 64 L44 50 M68 56 L78 66" />
          </g>
          <circle cx="34" cy="84" r="3.8" fill="#c82838" opacity="0.8" />
          <circle cx="42" cy="88" r="3.2" fill="#dc2626" opacity="0.8" />
          <circle cx="62" cy="64" r="2.5" fill="#d9ae4b" opacity="0.85" />
        </svg>
      </>
    );
  }

  // Dark Navy Section (Tata Kelola & Kepatuhan OJK): Warm Fairy String Lights + Wreath
  return (
    <>
      {/* Warm Champagne-Gold Fairy String Lights Across Top Edge */}
      <svg
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-14 w-full"
        viewBox="0 0 1140 54"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 4 Q142 36 285 8 Q427 38 570 8 Q712 36 855 8 Q997 38 1140 6"
          stroke="rgba(235,208,130,0.42)"
          strokeWidth="1.4"
        />
        <g>
          <circle cx="72" cy="18" r="3.4" fill="#fef08a" className="eko-bulb-a" />
          <circle cx="72" cy="18" r="9" fill="rgba(254,240,138,0.2)" className="eko-bulb-a" />
          <circle cx="144" cy="23" r="3.4" fill="#f87171" className="eko-bulb-b" />
          <circle cx="144" cy="23" r="8" fill="rgba(248,113,113,0.18)" className="eko-bulb-b" />
          <circle cx="216" cy="17" r="3.2" fill="#fff7d6" className="eko-bulb-c" />
          <circle cx="216" cy="17" r="8" fill="rgba(255,247,214,0.2)" className="eko-bulb-c" />
          <circle cx="356" cy="21" r="3.5" fill="#fef08a" className="eko-bulb-b" />
          <circle cx="356" cy="21" r="9" fill="rgba(254,240,138,0.2)" className="eko-bulb-b" />
          <circle cx="430" cy="24" r="3.4" fill="#34d399" className="eko-bulb-a" />
          <circle cx="430" cy="24" r="8" fill="rgba(52,211,153,0.18)" className="eko-bulb-a" />
          <circle cx="500" cy="18" r="3.2" fill="#ebd082" className="eko-bulb-c" />
          <circle cx="500" cy="18" r="8" fill="rgba(235,208,130,0.22)" className="eko-bulb-c" />
          <circle cx="642" cy="19" r="3.4" fill="#fef08a" className="eko-bulb-a" />
          <circle cx="642" cy="19" r="9" fill="rgba(254,240,138,0.2)" className="eko-bulb-a" />
          <circle cx="714" cy="23" r="3.4" fill="#f87171" className="eko-bulb-c" />
          <circle cx="714" cy="23" r="8" fill="rgba(248,113,113,0.18)" className="eko-bulb-c" />
          <circle cx="786" cy="17" r="3.2" fill="#fff7d6" className="eko-bulb-b" />
          <circle cx="786" cy="17" r="8" fill="rgba(255,247,214,0.2)" className="eko-bulb-b" />
          <circle cx="926" cy="20" r="3.5" fill="#ebd082" className="eko-bulb-c" />
          <circle cx="926" cy="20" r="9" fill="rgba(235,208,130,0.22)" className="eko-bulb-c" />
          <circle cx="998" cy="24" r="3.4" fill="#34d399" className="eko-bulb-b" />
          <circle cx="998" cy="24" r="8" fill="rgba(52,211,153,0.18)" className="eko-bulb-b" />
          <circle cx="1070" cy="17" r="3.2" fill="#fef08a" className="eko-bulb-a" />
          <circle cx="1070" cy="17" r="9" fill="rgba(254,240,138,0.2)" className="eko-bulb-a" />
        </g>
      </svg>

      {/* Luxury Christmas Wreath & Crimson-Gold Bow (Bottom-Left Corner) */}
      <svg
        className="pointer-events-none absolute -bottom-3 left-2 z-[2] w-[84px] opacity-55 sm:w-[118px] sm:opacity-80"
        viewBox="0 0 130 130"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="65" cy="65" r="40" stroke="#145a42" strokeWidth="15" opacity="0.88" />
        <circle cx="65" cy="65" r="40" stroke="#1f7a5c" strokeWidth="8" strokeDasharray="10 8" opacity="0.8" />
        <circle cx="65" cy="65" r="40" stroke="#ebd082" strokeWidth="2" strokeDasharray="4 14" opacity="0.9" />
        <circle cx="42" cy="40" r="3.5" fill="#dc2626" />
        <circle cx="90" cy="44" r="3.5" fill="#dc2626" />
        <circle cx="36" cy="84" r="3.5" fill="#ebd082" />
        <circle cx="92" cy="86" r="3.5" fill="#dc2626" />
        <path d="M65 26 C50 12 36 22 50 32 Z" fill="#c82838" />
        <path d="M65 26 C80 12 94 22 80 32 Z" fill="#c82838" />
        <path
          d="M60 30 L52 46 M70 30 L78 46"
          stroke="#c82838"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="65" cy="27" r="4.5" fill="#ebd082" />
      </svg>
    </>
  );
}
