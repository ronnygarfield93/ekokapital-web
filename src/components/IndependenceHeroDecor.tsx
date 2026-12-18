interface IndependenceHeroDecorProps {
  variant?: "home" | "subpage";
}

export function IndependenceHeroDecor({
  variant = "home",
}: IndependenceHeroDecorProps) {
  const isHome = variant === "home";

  return (
    <>
      {/* Subtle Crimson-Gold Patriotic Aurora Glow */}
      <div className="eko-id17-aurora pointer-events-none absolute inset-0" aria-hidden="true" />

      {!isHome && (
        /* Compact Hanging Red-White Pennants on Subpage PageHero (Top-Right) */
        <svg
          className="pointer-events-none absolute right-2 top-0 z-[2] w-[115px] opacity-80 sm:right-5 sm:w-[155px]"
          viewBox="0 0 210 100"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 0 Q82 38 154 10 Q184 2 210 14"
            stroke="#dc2626"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M18 7 Q84 44 156 18 Q186 9 210 21"
            stroke="#ffffff"
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity="0.92"
          />
          <g className="eko-xmas-sway-1">
            <line x1="72" y1="22" x2="72" y2="54" stroke="rgba(235,208,130,0.65)" strokeWidth="1.2" />
            <path d="M62 54 H82 V68 L72 77 L62 68 Z" fill="#dc2626" />
            <path d="M62 63 H82 V68 L72 77 L62 68 Z" fill="#ffffff" />
            <circle cx="72" cy="53" r="2.8" fill="#ebd082" />
          </g>
          <g className="eko-xmas-sway-2">
            <line x1="142" y1="20" x2="142" y2="48" stroke="rgba(235,208,130,0.65)" strokeWidth="1.2" />
            <path d="M133 48 H151 V61 L142 69 L133 61 Z" fill="#dc2626" />
            <path d="M133 56 H151 V61 L142 69 L133 61 Z" fill="#ffffff" />
            <circle cx="142" cy="47" r="2.6" fill="#ebd082" />
          </g>
        </svg>
      )}

      {isHome && (
        <>
          {/* Realistic Multi-Ring Fireworks Bursting Across Hero Sky (Nested outer translate + inner animation!) */}
          <svg
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
            viewBox="0 0 1160 440"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            {/* Firework 1 (Gold & Crimson, Top-Left) */}
            <g transform="translate(155, 92)">
              <g className="eko-fw-1">
                <g stroke="#f6e4ad" strokeWidth="2" strokeLinecap="round">
                  <line x1="0" y1="-16" x2="0" y2="-48" />
                  <line x1="0" y1="16" x2="0" y2="48" />
                  <line x1="-16" y1="0" x2="-48" y2="0" />
                  <line x1="16" y1="0" x2="48" y2="0" />
                  <line x1="-11" y1="-11" x2="-34" y2="-34" />
                  <line x1="11" y1="-11" x2="34" y2="-34" />
                  <line x1="-11" y1="11" x2="-34" y2="34" />
                  <line x1="11" y1="11" x2="34" y2="34" />
                </g>
                <g stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" transform="rotate(22.5)">
                  <line x1="0" y1="-12" x2="0" y2="-32" />
                  <line x1="0" y1="12" x2="0" y2="32" />
                  <line x1="-12" y1="0" x2="-32" y2="0" />
                  <line x1="12" y1="0" x2="32" y2="0" />
                  <line x1="-8" y1="-8" x2="-22" y2="-22" />
                  <line x1="8" y1="-8" x2="22" y2="-22" />
                  <line x1="-8" y1="8" x2="-22" y2="22" />
                  <line x1="8" y1="8" x2="22" y2="22" />
                </g>
                <circle cx="0" cy="0" r="4" fill="#fff7d6" />
              </g>
            </g>

            {/* Firework 2 (White & Gold, Upper-Center-Right) */}
            <g transform="translate(650, 74)">
              <g className="eko-fw-2">
                <g stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
                  <line x1="0" y1="-12" x2="0" y2="-38" />
                  <line x1="0" y1="12" x2="0" y2="38" />
                  <line x1="-12" y1="0" x2="-38" y2="0" />
                  <line x1="12" y1="0" x2="38" y2="0" />
                  <line x1="-8" y1="-8" x2="-27" y2="-27" />
                  <line x1="8" y1="-8" x2="27" y2="-27" />
                  <line x1="-8" y1="8" x2="-27" y2="27" />
                  <line x1="8" y1="8" x2="27" y2="27" />
                </g>
                <circle cx="0" cy="0" r="3.5" fill="#ebd082" />
              </g>
            </g>

            {/* Firework 3 (Gold & Crimson, Right Side) */}
            <g transform="translate(1055, 145)">
              <g className="eko-fw-3">
                <g stroke="#ebd082" strokeWidth="2" strokeLinecap="round">
                  <line x1="0" y1="-14" x2="0" y2="-44" />
                  <line x1="0" y1="14" x2="0" y2="44" />
                  <line x1="-14" y1="0" x2="-44" y2="0" />
                  <line x1="14" y1="0" x2="44" y2="0" />
                  <line x1="-10" y1="-10" x2="-31" y2="-31" />
                  <line x1="10" y1="-10" x2="31" y2="-31" />
                  <line x1="-10" y1="10" x2="-31" y2="31" />
                  <line x1="10" y1="10" x2="31" y2="31" />
                </g>
                <circle cx="0" cy="0" r="4" fill="#ef4444" />
              </g>
            </g>
          </svg>

          {/* Iconic Tugu Monas + Waving Sang Saka Merah-Putih Flag (Bottom-Left Hero Corner) */}
          <svg
            className="eko-xmas-tree-drop pointer-events-none absolute -bottom-1 left-1 z-[2] w-[148px] opacity-75 sm:left-3 sm:w-[225px] sm:opacity-90 lg:w-[255px]"
            viewBox="0 0 265 255"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ekoMonasStone" x1="84" y1="45" x2="84" y2="245" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="55%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              <linearGradient id="ekoMonasFlame" x1="84" y1="14" x2="84" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff7d6" />
                <stop offset="55%" stopColor="#f5c956" />
                <stop offset="100%" stopColor="#b07f1e" />
              </linearGradient>
              <radialGradient id="ekoFlameGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#ebd082" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#ebd082" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="84" cy="32" r="26" fill="url(#ekoFlameGlow)" />
            <path
              d="M84 12 C91 23 94 32 89 43 C87 46 85 48 84 48 C83 48 81 46 79 43 C74 32 77 23 84 12 Z"
              fill="url(#ekoMonasFlame)"
            />
            <rect x="74" y="48" width="20" height="5" rx="1.5" fill="#f8fafc" />
            <rect x="78" y="53" width="12" height="6" fill="#cbd5e1" />
            <path d="M78 59 L90 59 L96 198 L72 198 Z" fill="url(#ekoMonasStone)" />
            <path d="M46 198 L122 198 L112 218 L56 218 Z" fill="#e2e8f0" />
            <path d="M56 218 L112 218 L118 234 L50 234 Z" fill="#94a3b8" />
            <rect x="26" y="234" width="116" height="21" rx="3" fill="#475569" opacity="0.88" />

            {/* Waving Sang Saka Merah-Putih Flag Beside Monas */}
            <g transform="translate(148, 122)">
              <rect x="0" y="0" width="4" height="132" rx="2" fill="#ebd082" />
              <circle cx="2" cy="0" r="4.5" fill="#f6e4ad" />
              <g className="eko-id17-wave">
                <path
                  d="M4 6 Q30 -2 54 8 Q76 16 98 7 V31 Q76 40 54 32 Q30 22 4 30 Z"
                  fill="#dc2626"
                />
                <path
                  d="M4 30 Q30 22 54 32 Q76 40 98 31 V55 Q76 64 54 56 Q30 46 4 54 Z"
                  fill="#ffffff"
                />
              </g>
            </g>
          </svg>
        </>
      )}
    </>
  );
}
