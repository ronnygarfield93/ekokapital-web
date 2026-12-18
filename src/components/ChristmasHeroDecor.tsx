interface ChristmasHeroDecorProps {
  variant?: "home" | "subpage";
}

export function ChristmasHeroDecor({ variant = "home" }: ChristmasHeroDecorProps) {
  const isHome = variant === "home";

  return (
    <>
      {/* Subtle Emerald-Gold Festive Aurora Glow */}
      <div className="eko-xmas-aurora pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Hanging Luxury Champagne-Gold & Emerald Baubles (Top Right Corner) */}
      <svg
        className={`pointer-events-none absolute top-0 z-[2] ${
          isHome
            ? "right-3 w-[120px] opacity-90 sm:right-6 sm:w-[165px]"
            : "right-3 w-[105px] opacity-80 sm:right-6 sm:w-[138px]"
        }`}
        viewBox="0 0 170 128"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="ekoBaubleGold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="45%" stopColor="#e3b955" />
            <stop offset="100%" stopColor="#8b6114" />
          </radialGradient>
          <radialGradient id="ekoBaubleEmerald" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="45%" stopColor="#157a5b" />
            <stop offset="100%" stopColor="#072b20" />
          </radialGradient>
        </defs>
        <g className="eko-xmas-sway-1">
          <line x1="48" y1="0" x2="48" y2="66" stroke="rgba(235,208,130,0.55)" strokeWidth="1.2" />
          <rect x="43" y="65" width="10" height="5" rx="1.5" fill="#ebd082" />
          <circle cx="48" cy="84" r="15" fill="url(#ekoBaubleGold)" opacity="0.92" />
          <path d="M36 82 Q48 90 60 82" stroke="rgba(255,255,255,0.45)" strokeWidth="1.3" fill="none" />
          <circle cx="43" cy="79" r="3" fill="rgba(255,255,255,0.55)" />
        </g>
        <g className="eko-xmas-sway-2">
          <line x1="98" y1="0" x2="98" y2="42" stroke="rgba(235,208,130,0.5)" strokeWidth="1.1" />
          <path
            d="M98 40 L101 49 L110 52 L101 55 L98 64 L95 55 L86 52 L95 49 Z"
            fill="#f6e4ad"
            opacity="0.9"
          />
        </g>
        <g className="eko-xmas-sway-1">
          <line x1="140" y1="0" x2="140" y2="54" stroke="rgba(235,208,130,0.5)" strokeWidth="1.2" />
          <rect x="136" y="53" width="8" height="4" rx="1.5" fill="#ebd082" />
          <circle cx="140" cy="69" r="12" fill="url(#ekoBaubleEmerald)" opacity="0.88" />
          <circle cx="136" cy="65" r="2.5" fill="rgba(255,255,255,0.45)" />
        </g>
      </svg>

      {isHome && (
        <>
          {/* New Year's Eve Champagne-Gold & Starlight Fireworks Across Hero Sky */}
          <svg
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
            viewBox="0 0 1160 440"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            {/* Firework 1 (Champagne Gold & Warm White, Upper-Left) */}
            <g transform="translate(168, 84)">
              <g className="eko-fw-1">
                <g stroke="#f6e4ad" strokeWidth="2" strokeLinecap="round">
                  <line x1="0" y1="-15" x2="0" y2="-46" />
                  <line x1="0" y1="15" x2="0" y2="46" />
                  <line x1="-15" y1="0" x2="-46" y2="0" />
                  <line x1="15" y1="0" x2="46" y2="0" />
                  <line x1="-10" y1="-10" x2="-32" y2="-32" />
                  <line x1="10" y1="-10" x2="32" y2="-32" />
                  <line x1="-10" y1="10" x2="-32" y2="32" />
                  <line x1="10" y1="10" x2="32" y2="32" />
                </g>
                <g stroke="#fff7d6" strokeWidth="1.4" strokeLinecap="round" transform="rotate(22.5)">
                  <line x1="0" y1="-11" x2="0" y2="-30" />
                  <line x1="0" y1="11" x2="0" y2="30" />
                  <line x1="-11" y1="0" x2="-30" y2="0" />
                  <line x1="11" y1="0" x2="30" y2="0" />
                  <line x1="-7" y1="-7" x2="-21" y2="-21" />
                  <line x1="7" y1="-7" x2="21" y2="-21" />
                  <line x1="-7" y1="7" x2="-21" y2="21" />
                  <line x1="7" y1="7" x2="21" y2="21" />
                </g>
                <circle cx="0" cy="0" r="4" fill="#fff7d6" />
              </g>
            </g>

            {/* Firework 2 (Ice-Silver & Gold, Upper-Center) */}
            <g transform="translate(610, 68)">
              <g className="eko-fw-2">
                <g stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" opacity="0.88">
                  <line x1="0" y1="-12" x2="0" y2="-36" />
                  <line x1="0" y1="12" x2="0" y2="36" />
                  <line x1="-12" y1="0" x2="-36" y2="0" />
                  <line x1="12" y1="0" x2="36" y2="0" />
                  <line x1="-8" y1="-8" x2="-25" y2="-25" />
                  <line x1="8" y1="-8" x2="25" y2="-25" />
                  <line x1="-8" y1="8" x2="-25" y2="25" />
                  <line x1="8" y1="8" x2="25" y2="25" />
                </g>
                <g stroke="#ebd082" strokeWidth="1.3" strokeLinecap="round" transform="rotate(22.5)">
                  <line x1="0" y1="-9" x2="0" y2="-24" />
                  <line x1="0" y1="9" x2="0" y2="24" />
                  <line x1="-9" y1="0" x2="-24" y2="0" />
                  <line x1="9" y1="0" x2="24" y2="0" />
                </g>
                <circle cx="0" cy="0" r="3.5" fill="#fef08a" />
              </g>
            </g>

            {/* Firework 3 (Festive Ruby-Gold, Right Sky) */}
            <g transform="translate(995, 138)">
              <g className="eko-fw-3">
                <g stroke="#ebd082" strokeWidth="1.9" strokeLinecap="round">
                  <line x1="0" y1="-13" x2="0" y2="-40" />
                  <line x1="0" y1="13" x2="0" y2="40" />
                  <line x1="-13" y1="0" x2="-40" y2="0" />
                  <line x1="13" y1="0" x2="40" y2="0" />
                  <line x1="-9" y1="-9" x2="-28" y2="-28" />
                  <line x1="9" y1="-9" x2="28" y2="-28" />
                  <line x1="-9" y1="9" x2="-28" y2="28" />
                  <line x1="9" y1="9" x2="28" y2="28" />
                </g>
                <g stroke="#f87171" strokeWidth="1.4" strokeLinecap="round" transform="rotate(22.5)">
                  <line x1="0" y1="-10" x2="0" y2="-26" />
                  <line x1="0" y1="10" x2="0" y2="26" />
                  <line x1="-10" y1="0" x2="-26" y2="0" />
                  <line x1="10" y1="0" x2="26" y2="0" />
                </g>
                <circle cx="0" cy="0" r="3.8" fill="#fff7d6" />
              </g>
            </g>
          </svg>

          {/* Luxury Layered Christmas Tree + Stacked Gifts + Candy Cane (Bottom-Left Hero Corner) */}
          <svg
            className="eko-xmas-tree-drop pointer-events-none absolute -bottom-1 -left-2 z-[2] w-[155px] opacity-75 sm:w-[235px] sm:opacity-92 lg:w-[275px]"
            viewBox="0 0 295 275"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="ekoPineGrad"
                x1="110"
                y1="24"
                x2="110"
                y2="255"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1e6b52" />
                <stop offset="55%" stopColor="#0f4434" />
                <stop offset="100%" stopColor="#07221c" />
              </linearGradient>
              <linearGradient
                id="ekoGoldRibbon"
                x1="40"
                y1="80"
                x2="175"
                y2="210"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fff4cc" />
                <stop offset="50%" stopColor="#dfb552" />
                <stop offset="100%" stopColor="#a8791c" />
              </linearGradient>
              <radialGradient id="ekoStarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#ebd082" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#ebd082" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ekoGiftRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c82838" />
                <stop offset="100%" stopColor="#7f1320" />
              </linearGradient>
              <linearGradient id="ekoGiftGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f3dc98" />
                <stop offset="100%" stopColor="#b07f1e" />
              </linearGradient>
              <linearGradient id="ekoGiftNavy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b6cc4" />
                <stop offset="100%" stopColor="#162e5c" />
              </linearGradient>
              <linearGradient id="ekoSnowMound" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.28" />
              </linearGradient>
            </defs>

            {/* Soft Snow Ground Mound */}
            <path
              d="M0 275 Q65 246 142 256 Q218 248 286 275 Z"
              fill="url(#ekoSnowMound)"
            />

            <circle cx="105" cy="28" r="26" fill="url(#ekoStarGlow)" />
            <rect x="95" y="230" width="20" height="32" rx="3" fill="#4b321d" opacity="0.85" />
            <path
              d="M105 32 L145 94 L128 94 L166 152 L145 152 L188 216 L158 216 L196 242 L14 242 L52 216 L22 216 L65 152 L44 152 L82 94 L65 94 Z"
              fill="url(#ekoPineGrad)"
            />
            <path d="M105 32 L123 60 Q105 54 87 60 Z" fill="rgba(255,255,255,0.22)" />
            <path d="M65 94 Q105 104 145 94 L138 84 Q105 93 72 84 Z" fill="rgba(255,255,255,0.12)" />

            <path
              d="M77 102 Q108 120 136 106"
              stroke="url(#ekoGoldRibbon)"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            />
            <path
              d="M56 156 Q106 182 155 158"
              stroke="url(#ekoGoldRibbon)"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            />
            <path
              d="M36 212 Q105 240 174 210"
              stroke="url(#ekoGoldRibbon)"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />

            {/* Festive Ornaments & Twinkling Lights */}
            <circle cx="105" cy="72" r="3.2" fill="#fff3c4" className="eko-xmas-twinkle" />
            <circle cx="88" cy="124" r="3.8" fill="#dc2626" className="eko-xmas-twinkle eko-xmas-tw-1" />
            <circle cx="126" cy="132" r="3.2" fill="#fff7d6" className="eko-xmas-twinkle eko-xmas-tw-2" />
            <circle cx="72" cy="180" r="3.8" fill="#ebd082" className="eko-xmas-twinkle eko-xmas-tw-3" />
            <circle cx="114" cy="190" r="3.8" fill="#dc2626" className="eko-xmas-twinkle eko-xmas-tw-4" />
            <circle cx="148" cy="186" r="3.4" fill="#fff3c4" className="eko-xmas-twinkle eko-xmas-tw-1" />
            <circle cx="58" cy="222" r="3.5" fill="#ebd082" className="eko-xmas-twinkle eko-xmas-tw-2" />
            <circle cx="135" cy="224" r="3.8" fill="#fff7d6" className="eko-xmas-twinkle eko-xmas-tw-3" />

            {/* Top Gold Star */}
            <path
              d="M105 10 L109.5 22 L122 23 L112 31 L115 43 L105 36 L95 43 L98 31 L88 23 L100.5 22 Z"
              fill="#f6e4ad"
            />

            {/* Candy Cane Leaning Near Gifts */}
            <g transform="translate(242, 224) rotate(12)">
              <path
                d="M12 44 L12 12 C12 4 24 4 24 12"
                stroke="#ffffff"
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M12 44 L12 12 C12 4 24 4 24 12"
                stroke="#dc2626"
                strokeWidth="5.5"
                strokeDasharray="4.5 5"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Gift Box 1 (Large Crimson Red + Gold Ribbon & Bow) */}
            <g transform="translate(150, 224)">
              <rect x="0" y="9" width="46" height="37" rx="4" fill="url(#ekoGiftRed)" />
              <rect x="-2" y="4" width="50" height="9" rx="2.5" fill="#d93848" />
              <rect x="19" y="4" width="8" height="42" fill="#f3dc98" />
              <rect x="0" y="24" width="46" height="6.5" fill="#f3dc98" opacity="0.9" />
              {/* Ribbon Bow */}
              <path d="M23 5 C15 -5 5 2 14 6 Z" fill="#ebd082" />
              <path d="M23 5 C31 -5 41 2 32 6 Z" fill="#ebd082" />
              <circle cx="23" cy="5.5" r="3" fill="#fff4cc" />
            </g>

            {/* Gift Box 2 (Champagne Gold + Emerald Ribbon) */}
            <g transform="translate(200, 234)">
              <rect x="0" y="7" width="36" height="29" rx="3.5" fill="url(#ekoGiftGold)" />
              <rect x="-2" y="3" width="40" height="7.5" rx="2" fill="#f6e4ad" />
              <rect x="15" y="3" width="6.5" height="33" fill="#157a5b" />
              <rect x="0" y="18" width="36" height="5.5" fill="#157a5b" opacity="0.9" />
              <path d="M18 4 C11 -4 4 2 11 5 Z" fill="#1f9d76" />
              <path d="M18 4 C25 -4 32 2 25 5 Z" fill="#1f9d76" />
              <circle cx="18" cy="4.5" r="2.4" fill="#6ee7b7" />
            </g>

            {/* Gift Box 3 (Small Royal Blue + Gold Ribbon at Front-Left) */}
            <g transform="translate(114, 238)">
              <rect x="0" y="6" width="32" height="26" rx="3.5" fill="url(#ekoGiftNavy)" />
              <rect x="-1.5" y="2.5" width="35" height="7" rx="2" fill="#4f82dc" />
              <rect x="13" y="2.5" width="6" height="29.5" fill="#ebd082" />
              <path d="M16 3 C10 -4 4 1.5 10 4 Z" fill="#f6e4ad" />
              <path d="M16 3 C22 -4 28 1.5 22 4 Z" fill="#f6e4ad" />
              <circle cx="16" cy="3.5" r="2.2" fill="#fff7d6" />
            </g>
          </svg>

          {/* Cute Classic Snowman + Mini Pine + Small Gift Box (Bottom-Right Hero Corner) */}
          <div className="pointer-events-none absolute -bottom-1 right-2 z-[2] flex items-end sm:right-4">
            {/* Cute Cheerful Snowman */}
            <svg
              className="eko-snowman-gentle w-[96px] opacity-80 sm:w-[138px] sm:opacity-95 lg:w-[154px]"
              viewBox="0 0 175 205"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="ekoSnowBody" cx="38%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="68%" stopColor="#eef6ff" />
                  <stop offset="100%" stopColor="#bfd8f5" />
                </radialGradient>
                <linearGradient id="ekoScarfRed" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e11d48" />
                  <stop offset="100%" stopColor="#9f1239" />
                </linearGradient>
                <linearGradient id="ekoHatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#071226" />
                </linearGradient>
                <linearGradient id="ekoSnowRightMound" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Snow Base Mound */}
              <path
                d="M6 205 Q60 176 118 186 Q152 182 174 205 Z"
                fill="url(#ekoSnowRightMound)"
              />

              {/* Twig Arms (Waving Happily!) */}
              <g stroke="#6b4423" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                {/* Left Arm Raised Waving */}
                <path d="M56 124 L25 99 M34 106 L25 91 M34 106 L18 106" />
                {/* Right Arm Holding Cheerful Pose */}
                <path d="M114 124 L144 104 M134 111 L145 97 M134 111 L149 113" />
              </g>

              {/* Bottom Snowball */}
              <ellipse cx="85" cy="166" rx="40" ry="33" fill="url(#ekoSnowBody)" />
              {/* Middle Snowball */}
              <ellipse cx="85" cy="122" rx="31" ry="27" fill="url(#ekoSnowBody)" />
              {/* Head Snowball */}
              <circle cx="85" cy="79" r="23" fill="url(#ekoSnowBody)" />

              {/* Coal / Gold Buttons on Belly */}
              <circle cx="85" cy="116" r="3.4" fill="#1e293b" />
              <circle cx="85" cy="129" r="3.4" fill="#1e293b" />
              <circle cx="85" cy="142" r="3.4" fill="#d9ae4b" />

              {/* Cozy Red & Gold Scarf */}
              <path
                d="M62 96 Q85 107 108 96 Q111 103 107 107 Q85 117 63 107 Q59 103 62 96 Z"
                fill="url(#ekoScarfRed)"
              />
              {/* Scarf Flowing Tail */}
              <path
                d="M97 102 L113 128 C114 131 106 135 102 131 L88 106 Z"
                fill="url(#ekoScarfRed)"
              />
              <path d="M97 121 L107 117" stroke="#f6e4ad" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M100 126 L110 122" stroke="#f6e4ad" strokeWidth="2.2" strokeLinecap="round" />

              {/* Cute Face: Eyes, Rosy Cheeks, Carrot Nose, Happy Smile */}
              <circle cx="76" cy="74" r="3" fill="#0f172a" />
              <circle cx="75" cy="73" r="1" fill="#ffffff" />
              <circle cx="94" cy="74" r="3" fill="#0f172a" />
              <circle cx="93" cy="73" r="1" fill="#ffffff" />
              <ellipse cx="69.5" cy="82" rx="4.2" ry="2.4" fill="#fda4af" opacity="0.65" />
              <ellipse cx="100.5" cy="82" rx="4.2" ry="2.4" fill="#fda4af" opacity="0.65" />
              {/* Carrot Nose */}
              <path d="M84 78 L104 82 L84 85 Z" fill="#f97316" />
              <path d="M88 80 L95 81.5" stroke="#fdba74" strokeWidth="1.2" strokeLinecap="round" />
              {/* Friendly Dotted Smile */}
              <circle cx="76" cy="88" r="1.5" fill="#1e293b" />
              <circle cx="80.5" cy="90.5" r="1.5" fill="#1e293b" />
              <circle cx="85.5" cy="91" r="1.5" fill="#1e293b" />
              <circle cx="90.5" cy="90" r="1.5" fill="#1e293b" />
              <circle cx="94.5" cy="87.5" r="1.5" fill="#1e293b" />

              {/* Classic Top Hat Tilted Slightly + Gold Band + Holly */}
              <g transform="translate(85, 56) rotate(-7)">
                <rect x="-25" y="-2" width="50" height="6.5" rx="3.2" fill="url(#ekoHatGrad)" />
                <rect x="-17" y="-28" width="34" height="27" rx="3" fill="url(#ekoHatGrad)" />
                <rect x="-17" y="-8" width="34" height="6" fill="#c82838" />
                <rect x="-17" y="-8" width="34" height="1.6" fill="#ebd082" />
                {/* Little Holly Leaves & Berries on Hat */}
                <ellipse cx="11" cy="-7" rx="5.5" ry="2.6" transform="rotate(-24 11 -7)" fill="#15803d" />
                <ellipse cx="14" cy="-3" rx="5" ry="2.4" transform="rotate(20 14 -3)" fill="#16a34a" />
                <circle cx="9.5" cy="-4.5" r="2.1" fill="#ef4444" />
                <circle cx="12.5" cy="-4" r="1.9" fill="#f87171" />
              </g>

              {/* Cute Little Gift Box Beside Snowman */}
              <g transform="translate(122, 169)">
                <rect x="0" y="5" width="30" height="25" rx="3" fill="#c82838" />
                <rect x="-1.5" y="2" width="33" height="6.5" rx="2" fill="#e11d48" />
                <rect x="12.5" y="2" width="5.5" height="28" fill="#f6e4ad" />
                <rect x="0" y="15" width="30" height="4.5" fill="#f6e4ad" />
                <path d="M15 2.5 C10 -3.5 4 1 10 3.5 Z" fill="#ebd082" />
                <path d="M15 2.5 C20 -3.5 26 1 20 3.5 Z" fill="#ebd082" />
              </g>
            </svg>

            {/* Subtle Secondary Mini Pine Behind Right Edge (Desktop) */}
            <svg
              className="eko-xmas-tree-drop -ml-7 hidden w-[125px] opacity-75 lg:block"
              viewBox="0 0 160 200"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M80 22 L114 78 L98 78 L130 130 L110 130 L145 186 L15 186 L50 130 L30 130 L62 78 L46 78 Z"
                fill="rgba(16, 74, 56, 0.78)"
              />
              <path d="M55 82 Q80 96 105 84" stroke="rgba(235,208,130,0.65)" strokeWidth="2" fill="none" />
              <path d="M38 134 Q80 152 122 136" stroke="rgba(235,208,130,0.6)" strokeWidth="2.2" fill="none" />
              <circle cx="80" cy="18" r="5" fill="#f6e4ad" className="eko-xmas-twinkle eko-xmas-tw-2" />
              <circle cx="68" cy="108" r="2.8" fill="#ebd082" className="eko-xmas-twinkle eko-xmas-tw-1" />
              <circle cx="96" cy="148" r="2.8" fill="#fff7d6" className="eko-xmas-twinkle eko-xmas-tw-4" />
            </svg>
          </div>
        </>
      )}
    </>
  );
}
