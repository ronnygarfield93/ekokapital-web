"use client";

import { usePathname } from "next/navigation";
import type { SeasonalThemeKey, SeasonalThemeScope } from "@/lib/types";

interface ChristmasFooterDecorProps {
  activeTheme: SeasonalThemeKey;
  scope: SeasonalThemeScope;
  position: "top" | "bottom";
}

export function ChristmasFooterDecor({
  activeTheme,
  scope,
  position,
}: ChristmasFooterDecorProps) {
  const pathname = usePathname();
  if (activeTheme !== "christmas") return null;
  if (scope === "home" && pathname !== "/") return null;

  if (position === "top") {
    return (
      <svg
        className="pointer-events-none absolute inset-x-0 top-1 z-[3] h-5 w-full"
        viewBox="0 0 1200 26"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 0 H1200 V6 Q1140 20 1070 8 Q1000 18 930 7 Q850 22 770 8 Q690 19 610 7 Q530 22 450 8 Q370 19 290 7 Q210 21 130 8 Q65 18 0 10 Z"
          fill="rgba(255,255,255,0.22)"
        />
      </svg>
    );
  }

  return (
    <div
      className="pointer-events-none relative -mt-4 h-28 w-full overflow-hidden sm:h-36"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1160 152"
        preserveAspectRatio="xMidYMax meet"
        fill="none"
      >
        {/* Rolling Snow Hills Base */}
        <path
          d="M0 152 L0 128 Q160 108 340 126 Q560 144 760 122 Q960 104 1160 126 L1160 152 Z"
          fill="rgba(226, 240, 255, 0.16)"
        />
        <path
          d="M0 152 L0 136 Q240 122 490 136 Q740 148 970 130 Q1080 124 1160 134 L1160 152 Z"
          fill="rgba(255, 255, 255, 0.2)"
        />

        {/* New Year's Eve Fireworks in Footer Night Sky */}
        <g transform="translate(355, 32)">
          <g className="eko-fw-1" stroke="#f6e4ad" strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
            <line x1="0" y1="-7" x2="0" y2="-21" />
            <line x1="0" y1="7" x2="0" y2="21" />
            <line x1="-7" y1="0" x2="-21" y2="0" />
            <line x1="7" y1="0" x2="21" y2="0" />
            <line x1="-5" y1="-5" x2="-15" y2="-15" />
            <line x1="5" y1="-5" x2="15" y2="-15" />
            <line x1="-5" y1="5" x2="-15" y2="15" />
            <line x1="5" y1="5" x2="15" y2="15" />
          </g>
        </g>
        <g transform="translate(580, 24)">
          <g className="eko-fw-3" stroke="#f87171" strokeWidth="1.4" strokeLinecap="round" opacity="0.82">
            <line x1="0" y1="-6" x2="0" y2="-17" />
            <line x1="0" y1="6" x2="0" y2="17" />
            <line x1="-6" y1="0" x2="-17" y2="0" />
            <line x1="6" y1="0" x2="17" y2="0" />
            <line x1="-4.5" y1="-4.5" x2="-12" y2="-12" />
            <line x1="4.5" y1="-4.5" x2="12" y2="-12" />
            <line x1="-4.5" y1="4.5" x2="-12" y2="12" />
            <line x1="4.5" y1="4.5" x2="12" y2="12" />
          </g>
        </g>
        <g transform="translate(805, 30)">
          <g className="eko-fw-2" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" opacity="0.84">
            <line x1="0" y1="-7" x2="0" y2="-20" />
            <line x1="0" y1="7" x2="0" y2="20" />
            <line x1="-7" y1="0" x2="-20" y2="0" />
            <line x1="7" y1="0" x2="20" y2="0" />
            <line x1="-5" y1="-5" x2="-14" y2="-14" />
            <line x1="5" y1="-5" x2="14" y2="-14" />
            <line x1="-5" y1="5" x2="-14" y2="14" />
            <line x1="5" y1="5" x2="14" y2="14" />
          </g>
        </g>

        {/* ============================================================ */}
        {/* 1. SISI KIRI: 2 POHON NATAL + 4 KADO + CANDY CANE            */}
        {/* ============================================================ */}
        <g transform="translate(48, 12)">
          {/* Large Christmas Tree */}
          <rect x="52" y="114" width="12" height="18" rx="2" fill="#5c3d24" />
          <path
            d="M58 14 L84 52 L73 52 L98 86 L84 86 L112 120 L4 120 L32 86 L18 86 L43 52 L32 52 Z"
            fill="#12513d"
          />
          <path d="M40 56 Q58 67 76 58" stroke="#ebd082" strokeWidth="2" fill="none" opacity="0.9" />
          <path d="M26 90 Q58 104 90 92" stroke="#ebd082" strokeWidth="2.2" fill="none" opacity="0.9" />
          <path d="M58 4 L61 11 L68 12 L62.5 16.5 L64 23 L58 19.5 L52 23 L53.5 16.5 L48 12 L55 11 Z" fill="#f6e4ad" />
          <circle cx="50" cy="44" r="2.6" fill="#ef4444" className="eko-bulb-a" />
          <circle cx="68" cy="68" r="2.6" fill="#fef08a" className="eko-bulb-b" />
          <circle cx="42" cy="82" r="2.6" fill="#ebd082" className="eko-bulb-c" />
          <circle cx="78" cy="104" r="2.8" fill="#ef4444" className="eko-bulb-a" />
          <circle cx="34" cy="108" r="2.6" fill="#fff7d6" className="eko-bulb-b" />

          {/* Medium Companion Tree */}
          <rect x="134" y="118" width="9" height="14" rx="1.5" fill="#5c3d24" />
          <path
            d="M138 40 L158 70 L150 70 L170 98 L159 98 L178 122 L98 122 L117 98 L106 98 L126 70 L118 70 Z"
            fill="#0e4232"
          />
          <path d="M124 74 Q138 82 152 75" stroke="#ebd082" strokeWidth="1.6" fill="none" opacity="0.85" />
          <path d="M113 102 Q138 112 163 103" stroke="#ebd082" strokeWidth="1.8" fill="none" opacity="0.85" />
          <circle cx="138" cy="37" r="3.4" fill="#f6e4ad" className="eko-bulb-c" />
          <circle cx="130" cy="86" r="2.3" fill="#ef4444" className="eko-bulb-b" />
          <circle cx="148" cy="108" r="2.3" fill="#fef08a" className="eko-bulb-a" />

          {/* Stacked Gift Pile (4 Gifts + Candy Cane) */}
          {/* Gift 1: Red + Gold */}
          <g transform="translate(86, 108)">
            <rect x="0" y="4" width="28" height="22" rx="2.5" fill="#c82838" />
            <rect x="-1" y="2" width="30" height="5.5" rx="1.5" fill="#e11d48" />
            <rect x="11.5" y="2" width="5" height="24" fill="#f6e4ad" />
            <rect x="0" y="13" width="28" height="4" fill="#f6e4ad" />
            <path d="M14 2 C9 -4 4 0 9 3 Z" fill="#ebd082" />
            <path d="M14 2 C19 -4 24 0 19 3 Z" fill="#ebd082" />
          </g>
          {/* Gift 2: Gold + Emerald */}
          <g transform="translate(182, 108)">
            <rect x="0" y="4" width="26" height="22" rx="2.5" fill="#d9ae4b" />
            <rect x="-1" y="2" width="28" height="5" rx="1.5" fill="#f3dc98" />
            <rect x="10.5" y="2" width="5" height="24" fill="#157a5b" />
            <path d="M13 2 C8 -3.5 3.5 0.5 8.5 3 Z" fill="#1f9d76" />
            <path d="M13 2 C18 -3.5 22.5 0.5 17.5 3 Z" fill="#1f9d76" />
          </g>
          {/* Gift 3: Royal Blue + Gold */}
          <g transform="translate(212, 114)">
            <rect x="0" y="3" width="22" height="17" rx="2" fill="#2563eb" />
            <rect x="-1" y="1.5" width="24" height="4.5" rx="1.5" fill="#3b82f6" />
            <rect x="9" y="1.5" width="4" height="18.5" fill="#ebd082" />
          </g>
          {/* Gift 4: Emerald + Red on Top Left */}
          <g transform="translate(158, 115)">
            <rect x="0" y="3" width="20" height="16" rx="2" fill="#157a5b" />
            <rect x="8" y="3" width="4" height="16" fill="#dc2626" />
          </g>
          {/* Candy Cane */}
          <g transform="translate(244, 104) rotate(12)">
            <path d="M8 28 L8 8 C8 2 16 2 16 8" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            <path d="M8 28 L8 8 C8 2 16 2 16 8" stroke="#dc2626" strokeWidth="3.8" strokeDasharray="3.5 3.5" strokeLinecap="round" fill="none" />
          </g>
        </g>

        {/* ============================================================ */}
        {/* 2. TENGAH: SNOWMAN BESAR + SNOWMAN KECIL + KADO + PINUS MINI */}
        {/* ============================================================ */}
        <g transform="translate(450, 32)">
          {/* Little Background Pine Behind Snowmen */}
          <path d="M142 30 L164 68 L154 68 L178 106 L106 106 L130 68 L120 68 Z" fill="rgba(16, 82, 60, 0.78)" />
          <circle cx="142" cy="28" r="3" fill="#f6e4ad" className="eko-bulb-b" />

          {/* Big Cheerful Snowman (Left of Center Pair) */}
          <g transform="translate(20, 14)">
            <g className="eko-snowman-gentle">
              <g stroke="#6b4423" strokeWidth="2.8" strokeLinecap="round">
                <path d="M30 56 L10 42 M16 46 L10 36" />
                <path d="M68 56 L88 42 M82 46 L88 36" />
              </g>
              <ellipse cx="49" cy="84" rx="24" ry="20" fill="#eef6ff" />
              <ellipse cx="49" cy="57" rx="18.5" ry="16" fill="#ffffff" />
              <circle cx="49" cy="31" r="14" fill="#ffffff" />
              {/* Buttons */}
              <circle cx="49" cy="54" r="2.2" fill="#0f172a" />
              <circle cx="49" cy="63" r="2.2" fill="#0f172a" />
              <circle cx="49" cy="72" r="2.2" fill="#d9ae4b" />
              {/* Red Scarf */}
              <path d="M35 42 Q49 48 63 42 Q65 46 62 48 Q49 54 36 48 Z" fill="#dc2626" />
              <path d="M56 46 L65 62 L59 64 L51 48 Z" fill="#dc2626" />
              <line x1="57" y1="57" x2="63" y2="55" stroke="#f6e4ad" strokeWidth="1.6" />
              {/* Face */}
              <circle cx="43.5" cy="28" r="2" fill="#0f172a" />
              <circle cx="54.5" cy="28" r="2" fill="#0f172a" />
              <ellipse cx="39.5" cy="33" rx="2.6" ry="1.5" fill="#fda4af" opacity="0.7" />
              <ellipse cx="58.5" cy="33" rx="2.6" ry="1.5" fill="#fda4af" opacity="0.7" />
              <path d="M49 30.5 L61 33 L49 35 Z" fill="#f97316" />
              {/* Top Hat */}
              <g transform="translate(49, 17) rotate(-6)">
                <rect x="-15" y="-1" width="30" height="4" rx="2" fill="#0f172a" />
                <rect x="-10" y="-16" width="20" height="16" rx="2" fill="#0f172a" />
                <rect x="-10" y="-5" width="20" height="3.5" fill="#c82838" />
                <circle cx="7" cy="-3.5" r="2" fill="#16a34a" />
              </g>
            </g>
          </g>

          {/* Cute Mini Kid Snowman with Red Beanie Hat (Right of Center Pair!) */}
          <g transform="translate(158, 36)">
            <g className="eko-snowman-gentle">
              <g stroke="#6b4423" strokeWidth="2.4" strokeLinecap="round">
                <path d="M22 44 L8 33" />
                <path d="M50 44 L64 33" />
              </g>
              <ellipse cx="36" cy="66" rx="18" ry="15" fill="#eef6ff" />
              <ellipse cx="36" cy="45" rx="14" ry="12" fill="#ffffff" />
              <circle cx="36" cy="25" r="11" fill="#ffffff" />
              {/* Emerald Scarf */}
              <path d="M25 34 Q36 39 47 34 Q48 37 46 39 Q36 44 26 39 Z" fill="#15803d" />
              <path d="M41 37 L48 50 L43 51 L37 39 Z" fill="#15803d" />
              {/* Face */}
              <circle cx="32" cy="23" r="1.7" fill="#0f172a" />
              <circle cx="40" cy="23" r="1.7" fill="#0f172a" />
              <path d="M36 24.5 L45 26.5 L36 28 Z" fill="#f97316" />
              {/* Santa Beanie Cap */}
              <path d="M25 20 C27 10 43 9 47 19 Z" fill="#dc2626" />
              <rect x="24" y="18" width="24" height="3.8" rx="1.9" fill="#ffffff" />
              <circle cx="46" cy="11" r="3" fill="#ffffff" />
            </g>
          </g>

          {/* Gifts Between & Beside Center Snowmen */}
          <g transform="translate(116, 92)">
            <rect x="0" y="4" width="24" height="20" rx="2" fill="#dc2626" />
            <rect x="-1" y="2" width="26" height="5" rx="1.5" fill="#ef4444" />
            <rect x="10" y="2" width="4.5" height="22" fill="#f6e4ad" />
            <path d="M12 2 C8 -3 4 0 8 2.5 Z" fill="#ebd082" />
            <path d="M12 2 C16 -3 20 0 16 2.5 Z" fill="#ebd082" />
          </g>
          <g transform="translate(144, 98)">
            <rect x="0" y="3" width="18" height="14" rx="2" fill="#eab308" />
            <rect x="7.5" y="3" width="3.5" height="14" fill="#15803d" />
          </g>
          <g transform="translate(226, 94)">
            <rect x="0" y="4" width="22" height="18" rx="2" fill="#1d4ed8" />
            <rect x="9" y="4" width="4" height="18" fill="#ebd082" />
            <rect x="0" y="11" width="22" height="3.5" fill="#ebd082" />
          </g>
        </g>

        {/* ============================================================ */}
        {/* 3. SISI KANAN: POHON NATAL BESAR + 3 KADO + SNOWMAN KANAN    */}
        {/* ============================================================ */}
        <g transform="translate(835, 12)">
          {/* Gift Boxes Left of Right Tree */}
          <g transform="translate(8, 108)">
            <rect x="0" y="4" width="26" height="22" rx="2.5" fill="#d9ae4b" />
            <rect x="-1" y="2" width="28" height="5" rx="1.5" fill="#f6e4ad" />
            <rect x="10.5" y="2" width="5" height="24" fill="#dc2626" />
            <path d="M13 2 C8.5 -3.5 4 0.5 8.5 3 Z" fill="#ef4444" />
            <path d="M13 2 C17.5 -3.5 22 0.5 17.5 3 Z" fill="#ef4444" />
          </g>
          <g transform="translate(38, 114)">
            <rect x="0" y="3" width="22" height="17" rx="2" fill="#c82838" />
            <rect x="9" y="3" width="4" height="17" fill="#ebd082" />
          </g>

          {/* Large Right Christmas Tree */}
          <rect x="108" y="114" width="12" height="18" rx="2" fill="#5c3d24" />
          <path
            d="M114 16 L140 54 L129 54 L154 88 L140 88 L168 120 L60 120 L88 88 L74 88 L99 54 L88 54 Z"
            fill="#12513d"
          />
          <path d="M96 58 Q114 68 132 59" stroke="#ebd082" strokeWidth="2" fill="none" opacity="0.9" />
          <path d="M82 92 Q114 105 146 93" stroke="#ebd082" strokeWidth="2.2" fill="none" opacity="0.9" />
          <path d="M114 6 L117 13 L124 14 L118.5 18.5 L120 25 L114 21.5 L108 25 L109.5 18.5 L104 14 L111 13 Z" fill="#f6e4ad" />
          <circle cx="106" cy="46" r="2.6" fill="#fef08a" className="eko-bulb-b" />
          <circle cx="124" cy="70" r="2.6" fill="#ef4444" className="eko-bulb-a" />
          <circle cx="96" cy="84" r="2.6" fill="#fff7d6" className="eko-bulb-c" />
          <circle cx="134" cy="106" r="2.8" fill="#ebd082" className="eko-bulb-b" />
          <circle cx="90" cy="108" r="2.6" fill="#ef4444" className="eko-bulb-a" />

          {/* Third Snowman Waving on Far Right */}
          <g transform="translate(174, 34)">
            <g className="eko-snowman-gentle">
              <g stroke="#6b4423" strokeWidth="2.6" strokeLinecap="round">
                <path d="M24 50 L8 36" />
                <path d="M56 50 L72 36" />
              </g>
              <ellipse cx="40" cy="76" rx="20" ry="17" fill="#eef6ff" />
              <ellipse cx="40" cy="52" rx="15.5" ry="13.5" fill="#ffffff" />
              <circle cx="40" cy="29" r="12" fill="#ffffff" />
              <circle cx="40" cy="49" r="1.9" fill="#0f172a" />
              <circle cx="40" cy="57" r="1.9" fill="#0f172a" />
              {/* Gold & Red Scarf */}
              <path d="M28 38 Q40 44 52 38 Q53 42 51 44 Q40 49 29 44 Z" fill="#e11d48" />
              <path d="M46 42 L53 56 L48 58 L41 44 Z" fill="#e11d48" />
              {/* Face */}
              <circle cx="35.5" cy="26.5" r="1.8" fill="#0f172a" />
              <circle cx="44.5" cy="26.5" r="1.8" fill="#0f172a" />
              <path d="M40 28.5 L50 30.5 L40 32 Z" fill="#f97316" />
              {/* Top Hat */}
              <g transform="translate(40, 17) rotate(6)">
                <rect x="-13" y="-1" width="26" height="3.6" rx="1.8" fill="#0f172a" />
                <rect x="-9" y="-14" width="18" height="14" rx="2" fill="#0f172a" />
                <rect x="-9" y="-4.5" width="18" height="3.2" fill="#ebd082" />
              </g>
            </g>
          </g>

          {/* Final Red Gift Box on Far Right */}
          <g transform="translate(248, 108)">
            <rect x="0" y="4" width="26" height="22" rx="2.5" fill="#157a5b" />
            <rect x="-1" y="2" width="28" height="5" rx="1.5" fill="#1f9d76" />
            <rect x="10.5" y="2" width="5" height="24" fill="#f6e4ad" />
            <path d="M13 2 C8.5 -3.5 4 0.5 8.5 3 Z" fill="#ebd082" />
            <path d="M13 2 C17.5 -3.5 22 0.5 17.5 3 Z" fill="#ebd082" />
          </g>
        </g>
      </svg>
    </div>
  );
}
