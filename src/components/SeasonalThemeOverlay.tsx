"use client";

import { usePathname } from "next/navigation";
import type { Lang, SeasonalThemeKey, SeasonalThemeScope } from "@/lib/types";

interface SeasonalThemeOverlayProps {
  activeTheme: SeasonalThemeKey;
  scope: SeasonalThemeScope;
  greetingId: string;
  greetingEn: string;
  lang: Lang;
}

const SNOW_FLAKES: Array<{
  cls: string;
  star?: boolean;
  mobileHide?: boolean;
  homeOnly?: boolean;
}> = [
  { cls: "eko-sf-1" },
  { cls: "eko-sf-2", mobileHide: true },
  { cls: "eko-sf-3", star: true },
  { cls: "eko-sf-4" },
  { cls: "eko-sf-5", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-6" },
  { cls: "eko-sf-7", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-8" },
  { cls: "eko-sf-9", star: true, mobileHide: true },
  { cls: "eko-sf-10", homeOnly: true },
  { cls: "eko-sf-11" },
  { cls: "eko-sf-12", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-13" },
  { cls: "eko-sf-14", mobileHide: true },
  { cls: "eko-sf-15", star: true, homeOnly: true },
  { cls: "eko-sf-16" },
  { cls: "eko-sf-17", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-18" },
  { cls: "eko-sf-19", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-20" },
  { cls: "eko-sf-21", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-22", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-23", mobileHide: true, homeOnly: true },
  { cls: "eko-sf-24", star: true, mobileHide: true, homeOnly: true },
];

const BALLOONS: Array<{
  cls: string;
  isRed: boolean;
  mobileHide?: boolean;
  homeOnly?: boolean;
}> = [
  { cls: "eko-bl-1", isRed: true },
  { cls: "eko-bl-2", isRed: false, mobileHide: true },
  { cls: "eko-bl-3", isRed: true, homeOnly: true },
  { cls: "eko-bl-4", isRed: false, mobileHide: true, homeOnly: true },
  { cls: "eko-bl-5", isRed: true },
  { cls: "eko-bl-6", isRed: false },
  { cls: "eko-bl-7", isRed: true, mobileHide: true, homeOnly: true },
];

export function SeasonalThemeOverlay({
  activeTheme,
  scope,
  greetingId,
  greetingEn,
  lang,
}: SeasonalThemeOverlayProps) {
  const pathname = usePathname();

  if (activeTheme === "none") return null;
  const isHome = pathname === "/";
  if (scope === "home" && !isHome) return null;

  const greeting = (lang === "en" ? greetingEn : greetingId).trim();
  const isChristmas = activeTheme === "christmas";
  const isIndependence = activeTheme === "independence";

  return (
    <>
      {greeting && (
        <div
          className={`relative z-40 px-4 py-2 text-center text-[11px] font-semibold tracking-wide sm:text-xs ${
            isIndependence
              ? "eko-id17-ribbon text-white"
              : "eko-xmas-ribbon text-amber-100"
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5">
            <span className="text-gold-300" aria-hidden="true">
              ✦
            </span>
            <span>{greeting}</span>
            <span className="text-gold-300" aria-hidden="true">
              ✦
            </span>
          </div>
        </div>
      )}

      {/* Full-Viewport Falling Snow (Christmas) OR Floating Merah-Putih Balloons (17 Agustus) */}
      <div className="eko-snow-layer" aria-hidden="true">
        {isChristmas &&
          SNOW_FLAKES.map((flake, idx) => {
            if (!isHome && flake.homeOnly) return null;
            const baseCls = flake.star ? "eko-sf-star" : "eko-sf";
            const hideCls = flake.mobileHide ? " eko-sf-mobile-hide" : "";
            return (
              <span key={idx} className={`${baseCls} ${flake.cls}${hideCls}`}>
                {flake.star ? "✦" : null}
              </span>
            );
          })}

        {isIndependence &&
          BALLOONS.map((b, idx) => {
            if (!isHome && b.homeOnly) return null;
            const hideCls = b.mobileHide ? " eko-sf-mobile-hide" : "";
            return (
              <span key={idx} className={`eko-balloon-item ${b.cls}${hideCls}`}>
                <svg width="34" height="56" viewBox="0 0 36 58" fill="none">
                  <ellipse
                    cx="18"
                    cy="19"
                    rx="14"
                    ry="17"
                    fill={b.isRed ? "#dc2626" : "#ffffff"}
                    stroke={b.isRed ? "#991b1b" : "#cbd5e1"}
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="13"
                    cy="13"
                    rx="3.5"
                    ry="6"
                    fill="rgba(255,255,255,0.45)"
                    transform="rotate(-18 13 13)"
                  />
                  <polygon
                    points="15,36 21,36 18,39"
                    fill={b.isRed ? "#dc2626" : "#e2e8f0"}
                  />
                  <path
                    d="M18 39 Q14 48 20 57"
                    stroke="rgba(235,208,130,0.85)"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </svg>
              </span>
            );
          })}
      </div>

      {/* Full-Page Looping Flyover: Santa Sleigh (Christmas) OR Helicopter Carrying Giant Merah-Putih Flag (17 Agustus) */}
      <div className="eko-santa-viewport" aria-hidden="true">
        <div className="eko-santa-track">
          <div className="eko-santa-bob">
            {isChristmas && (
              <svg
                width="310"
                height="86"
                viewBox="0 0 340 94"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient
                    id="ekoTourSleighGold"
                    x1="75"
                    y1="30"
                    x2="175"
                    y2="78"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#d93848" />
                    <stop offset="100%" stopColor="#8f1622" />
                  </linearGradient>
                  <linearGradient
                    id="ekoTourReindeer"
                    x1="180"
                    y1="15"
                    x2="335"
                    y2="75"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#d9a441" />
                    <stop offset="55%" stopColor="#b87c24" />
                    <stop offset="100%" stopColor="#8c5615" />
                  </linearGradient>
                  <linearGradient
                    id="ekoTourTrail"
                    x1="0"
                    y1="55"
                    x2="92"
                    y2="55"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#ebd082" stopOpacity="0" />
                    <stop offset="100%" stopColor="#f5c956" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                <path
                  d="M4 66 Q45 72 86 60"
                  stroke="url(#ekoTourTrail)"
                  strokeWidth="2.2"
                  strokeDasharray="4 5"
                  strokeLinecap="round"
                />
                <path
                  d="M16 54 Q52 60 88 51"
                  stroke="url(#ekoTourTrail)"
                  strokeWidth="1.4"
                  strokeDasharray="2 6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle cx="18" cy="64" r="2.2" fill="#f5c956" className="eko-xmas-twinkle eko-xmas-tw-1" />
                <circle cx="36" cy="57" r="2.7" fill="#ebd082" className="eko-xmas-twinkle eko-xmas-tw-2" />
                <circle cx="54" cy="67" r="2.3" fill="#fff3c4" className="eko-xmas-twinkle eko-xmas-tw-3" />
                <circle cx="70" cy="54" r="2.8" fill="#f5c956" className="eko-xmas-twinkle eko-xmas-tw-4" />
                <path
                  d="M46 47 L47.5 51 L51.5 52.5 L47.5 54 L46 58 L44.5 54 L40.5 52.5 L44.5 51 Z"
                  fill="#f5c956"
                  className="eko-xmas-twinkle eko-xmas-tw-2"
                />

                <path
                  d="M150 48 Q195 52 240 43 Q272 39 306 37"
                  stroke="#d9ae4b"
                  strokeWidth="1.3"
                  fill="none"
                />
                <path
                  d="M152 54 Q198 58 242 50 Q274 47 302 45"
                  stroke="#cfa03b"
                  strokeWidth="1"
                  fill="none"
                />

                <g>
                  <path
                    d="M78 73 C84 79 144 79 162 72 C170 69 175 63 172 58 C170 55 166 56 167 59 C168 62 164 66 158 68 C142 74 92 74 83 69 Z"
                    fill="#e5bc59"
                  />
                  <rect x="100" y="65" width="3.5" height="8" rx="1" fill="#d9ae4b" />
                  <rect x="142" y="65" width="3.5" height="8" rx="1" fill="#d9ae4b" />

                  <ellipse cx="105" cy="45" rx="11" ry="12" fill="#157a5b" />
                  <rect
                    x="97"
                    y="34"
                    width="8"
                    height="8"
                    rx="1.5"
                    transform="rotate(-14 97 34)"
                    fill="#ebd082"
                  />

                  <path d="M120 53 C120 43 125 36 132 36 C139 36 143 43 143 53 Z" fill="#c82838" />
                  <circle cx="132" cy="30" r="6" fill="#fde6d2" />
                  <path d="M128 32 Q134 39 138 32 Z" fill="#ffffff" />
                  <path d="M126 27 C127 19 136 17 141 21 L122 23 Z" fill="#dc2626" />
                  <rect x="125" y="25.5" width="14" height="2.8" rx="1.4" fill="#ffffff" />
                  <circle cx="121" cy="23.5" r="2.7" fill="#ffffff" />
                  <path
                    d="M136 41 L147 31"
                    stroke="#c82838"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <circle cx="147.5" cy="30.5" r="2.1" fill="#ffffff" />
                  <path
                    d="M139 45 L151 47"
                    stroke="#c82838"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />

                  <path
                    d="M86 43 C90 42 97 46 101 52 L139 52 C145 52 150 45 156 42 C161 40 165 44 162 49 C158 56 152 66 142 66 L98 66 C89 66 83 58 84 48 C84 45 85 43 86 43 Z"
                    fill="url(#ekoTourSleighGold)"
                    stroke="#ebd082"
                    strokeWidth="1.5"
                  />
                </g>

                <g transform="translate(182, 34)" fill="url(#ekoTourReindeer)">
                  <ellipse cx="22" cy="22" rx="13" ry="6.2" transform="rotate(-10 22 22)" />
                  <path d="M31 18 L38 8 L42 10 L35 22 Z" />
                  <ellipse cx="42" cy="9" rx="5.2" ry="3.1" transform="rotate(-12 42 9)" />
                  <path
                    d="M40 6 L37 0 M38 3 L34 2 M42 6 L44 0 M43 3 L46 1"
                    stroke="#8c5615"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 25 L5 35 M17 26 L12 37 M29 22 L38 31 M32 20 L43 26"
                    stroke="url(#ekoTourReindeer)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path d="M9 21 L5 18" stroke="#f6e4ad" strokeWidth="2.2" strokeLinecap="round" />
                </g>

                <g transform="translate(232, 26)" fill="url(#ekoTourReindeer)">
                  <ellipse cx="22" cy="22" rx="13.5" ry="6.2" transform="rotate(-12 22 22)" />
                  <path d="M31 18 L38 8 L42 10 L35 22 Z" />
                  <ellipse cx="42" cy="9" rx="5.2" ry="3.1" transform="rotate(-12 42 9)" />
                  <path
                    d="M40 6 L37 0 M38 3 L34 2 M42 6 L44 0 M43 3 L46 1"
                    stroke="#8c5615"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 25 L4 34 M17 26 L11 36 M29 22 L39 30 M32 20 L44 25"
                    stroke="url(#ekoTourReindeer)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path d="M9 21 L5 18" stroke="#f6e4ad" strokeWidth="2.2" strokeLinecap="round" />
                </g>

                <g transform="translate(282, 18)" fill="url(#ekoTourReindeer)">
                  <ellipse cx="22" cy="22" rx="13.5" ry="6.3" transform="rotate(-14 22 22)" />
                  <path d="M31 18 L38 8 L42 10 L35 22 Z" />
                  <ellipse cx="42.5" cy="9" rx="5.4" ry="3.2" transform="rotate(-10 42.5 9)" />
                  <path
                    d="M40 6 L37 0 M38 3 L34 2 M42 6 L45 0 M43 3 L47 1"
                    stroke="#8c5615"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 25 L4 34 M17 26 L11 36 M29 22 L40 29 M32 20 L45 24"
                    stroke="url(#ekoTourReindeer)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path d="M9 21 L5 18" stroke="#f6e4ad" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="48.5" cy="8.5" r="2.7" fill="#ef4444" />
                  <circle
                    cx="48.5"
                    cy="8.5"
                    r="6.2"
                    fill="rgba(239, 68, 68, 0.35)"
                    className="eko-xmas-twinkle"
                  />
                </g>
              </svg>
            )}

            {isIndependence && (
              /* Iconic Helicopter Carrying Giant Billowing Sang Saka Merah-Putih Indonesian Flag! */
              <svg
                width="335"
                height="104"
                viewBox="0 0 360 112"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="ekoHeliBody" x1="215" y1="22" x2="345" y2="74" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#607352" />
                    <stop offset="55%" stopColor="#46573b" />
                    <stop offset="100%" stopColor="#2c3825" />
                  </linearGradient>
                  <linearGradient id="ekoHeliGlass" x1="292" y1="30" x2="336" y2="54" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#cbd5e1" />
                    <stop offset="55%" stopColor="#64748b" />
                    <stop offset="100%" stopColor="#1e293b" />
                  </linearGradient>
                  <linearGradient id="ekoFlagRed" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#b91c1c" />
                    <stop offset="50%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#dc2626" />
                  </linearGradient>
                  <linearGradient id="ekoFlagWhite" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#e2e8f0" />
                    <stop offset="50%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f8fafc" />
                  </linearGradient>
                </defs>

                {/* Tow Cable Connecting Helicopter Belly/Skid to Flag Pole Bar */}
                <path
                  d="M276 68 Q228 70 166 54"
                  stroke="#d6d3d1"
                  strokeWidth="1.8"
                  fill="none"
                />
                <path
                  d="M268 68 Q226 76 166 94"
                  stroke="#a8a29e"
                  strokeWidth="1.4"
                  fill="none"
                  opacity="0.85"
                />

                {/* Giant Billowing Sang Saka Merah-Putih Flag Being Towed Behind Helicopter */}
                <g className="eko-heli-flag-wave">
                  {/* Leading-Edge Golden Stabilizer Bar */}
                  <rect x="163" y="48" width="4" height="52" rx="2" fill="#ebd082" />
                  <circle cx="165" cy="48" r="2.8" fill="#fff7d6" />
                  <circle cx="165" cy="100" r="3" fill="#c4932b" />

                  {/* Top Red Half of Indonesian Flag */}
                  <path
                    d="M164 50 Q126 42 88 52 Q50 61 12 52 L16 74 Q52 83 90 74 Q126 65 164 73 Z"
                    fill="url(#ekoFlagRed)"
                  />
                  {/* Bottom White Half of Indonesian Flag */}
                  <path
                    d="M164 73 Q126 65 90 74 Q52 83 16 74 L20 96 Q54 105 92 96 Q128 87 164 95 Z"
                    fill="url(#ekoFlagWhite)"
                    stroke="#cbd5e1"
                    strokeWidth="0.6"
                  />
                  {/* Subtle Fabric Fold Highlights */}
                  <path
                    d="M124 49 L126 92 M66 57 L69 99"
                    stroke="rgba(15,23,42,0.12)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Army Green Helicopter Assembly (Facing Right — Automatically Flips Facing Left on Return Legs!) */}
                <g transform="translate(188, 6)">
                  {/* Spinning Main Top Rotor Blades */}
                  <g className="eko-heli-rotor">
                    <rect x="30" y="9" width="132" height="3.8" rx="1.9" fill="#475569" />
                    <rect x="30" y="9" width="14" height="3.8" rx="1.9" fill="#eab308" />
                    <rect x="148" y="9" width="14" height="3.8" rx="1.9" fill="#eab308" />
                  </g>
                  {/* Rotor Mast & Hub */}
                  <rect x="92" y="12" width="7" height="12" rx="1.5" fill="#475569" />
                  <ellipse cx="95.5" cy="11" rx="7" ry="2.8" fill="#64748b" />

                  {/* Tail Boom & Vertical Stabilizer Fin */}
                  <path
                    d="M16 36 L74 34 L74 44 L16 42 Z"
                    fill="url(#ekoHeliBody)"
                    stroke="#849b74"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M8 22 L20 22 L28 40 L14 40 Z"
                    fill="#3a4930"
                    stroke="#849b74"
                    strokeWidth="0.7"
                  />
                  {/* Spinning Tail Rotor */}
                  <circle cx="14" cy="37" r="9.5" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.85" />
                  <circle cx="14" cy="37" r="2.6" fill="#94a3b8" />

                  {/* Main Fuselage (Clean Hijau Army Olive Drab) */}
                  <path
                    d="M66 30 C74 22 104 20 124 24 C144 28 160 40 162 50 C163 58 152 62 132 62 L84 62 C70 62 62 54 64 40 C64.5 35 65 32 66 30 Z"
                    fill="url(#ekoHeliBody)"
                    stroke="#8fa67f"
                    strokeWidth="1.2"
                  />
                  {/* Subtle Dark Army Camo Panel Accent */}
                  <path d="M72 52 H152" stroke="#263120" strokeWidth="2.5" opacity="0.65" />

                  {/* Cockpit Windshield & Side Cabin Window */}
                  <path
                    d="M118 26 C136 28 150 36 155 46 L118 46 Z"
                    fill="url(#ekoHeliGlass)"
                  />
                  <path d="M126 30 L144 42" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
                  <rect x="86" y="31" width="24" height="13" rx="3" fill="#94a3b8" opacity="0.85" />
                  {/* Small TNI / Nusantara Gold Star Roundel on Side Door */}
                  <circle cx="76" cy="38" r="4.5" fill="#2c3825" stroke="#8fa67f" strokeWidth="0.8" />
                  <path d="M76 35 L77 37.4 L79.5 37.5 L77.5 39 L78.2 41.3 L76 40 L73.8 41.3 L74.5 39 L72.5 37.5 L75 37.4 Z" fill="#ebd082" />

                  {/* Landing Skids */}
                  <line x1="88" y1="62" x2="84" y2="71" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
                  <line x1="130" y1="62" x2="134" y2="71" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
                  <path
                    d="M72 71 H146 Q153 71 156 66"
                    stroke="#94a3b8"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
