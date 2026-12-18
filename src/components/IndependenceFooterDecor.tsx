"use client";

import { usePathname } from "next/navigation";
import type { SeasonalThemeKey, SeasonalThemeScope } from "@/lib/types";

interface IndependenceFooterDecorProps {
  activeTheme: SeasonalThemeKey;
  scope: SeasonalThemeScope;
  position: "top" | "bottom";
}

export function IndependenceFooterDecor({
  activeTheme,
  scope,
  position,
}: IndependenceFooterDecorProps) {
  const pathname = usePathname();
  if (activeTheme !== "independence") return null;
  if (scope === "home" && pathname !== "/") return null;

  if (position === "top") {
    return (
      <svg
        className="pointer-events-none absolute inset-x-0 top-1 z-[3] h-4 w-full"
        viewBox="0 0 1200 20"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 0 H1200 V5 Q1050 16 900 6 Q750 16 600 6 Q450 16 300 6 Q150 16 0 7 Z"
          fill="rgba(220,38,38,0.28)"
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
        {/* Festive Field Horizon */}
        <path
          d="M0 152 L0 134 Q290 122 580 134 Q870 144 1160 130 L1160 152 Z"
          fill="rgba(220,38,38,0.18)"
        />
        <path
          d="M0 152 L0 139 Q320 130 640 140 Q920 147 1160 136 L1160 152 Z"
          fill="rgba(255,255,255,0.15)"
        />

        {/* Subtle Fireworks in Footer Night Sky */}
        <g transform="translate(345, 34)">
          <g className="eko-fw-1" stroke="#ebd082" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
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
        <g transform="translate(745, 30)">
          <g className="eko-fw-2" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" opacity="0.8">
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

        {/* 1. LOMBA PANJAT PINANG (SISI KIRI) */}
        <g transform="translate(100, 10)">
          <rect x="78" y="20" width="8" height="116" rx="3" fill="#c89d4c" />
          <line x1="80" y1="22" x2="80" y2="134" stroke="#f6e4ad" strokeWidth="1.2" opacity="0.5" />
          <rect x="81" y="4" width="2" height="18" fill="#ebd082" />
          <rect x="83" y="5" width="18" height="5.5" fill="#dc2626" />
          <rect x="83" y="10.5" width="18" height="5.5" fill="#ffffff" />

          <ellipse cx="82" cy="28" rx="46" ry="8" stroke="#ebd082" strokeWidth="3" fill="none" />
          <line x1="40" y1="28" x2="124" y2="28" stroke="#c89d4c" strokeWidth="2" />
          <line x1="48" y1="30" x2="48" y2="42" stroke="#f6e4ad" strokeWidth="1" />
          <rect x="41" y="42" width="14" height="12" rx="2" fill="#dc2626" />
          <rect x="46.5" y="42" width="3" height="12" fill="#ebd082" />
          <line x1="65" y1="33" x2="65" y2="44" stroke="#f6e4ad" strokeWidth="1" />
          <rect x="59" y="44" width="12" height="11" rx="2" fill="#ebd082" />
          <line x1="114" y1="30" x2="114" y2="41" stroke="#f6e4ad" strokeWidth="1" />
          <g transform="translate(101, 41)" stroke="#f8fafc" strokeWidth="1.6" fill="none">
            <circle cx="5" cy="11" r="4.5" />
            <circle cx="20" cy="11" r="4.5" />
            <path d="M5 11 L12 5 L20 11 M12 5 L10 2 M12 5 L15 11" />
          </g>

          <g transform="translate(55, 94)">
            <circle cx="15" cy="8" r="6" fill="#fde6d2" />
            <rect x="9" y="4.5" width="12" height="3" rx="1" fill="#dc2626" />
            <path d="M9 15 H21 L23 30 H7 Z" fill="#dc2626" />
            <path d="M10 30 L8 42 M20 30 L22 42" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <path d="M19 18 L27 14" stroke="#fde6d2" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <g transform="translate(86, 95)">
            <circle cx="13" cy="8" r="6" fill="#fde6d2" />
            <rect x="7" y="4.5" width="12" height="3" rx="1" fill="#dc2626" />
            <path d="M7 15 H19 L21 29 H5 Z" fill="#ffffff" />
            <path d="M9 29 L7 41 M18 29 L20 41" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <path d="M7 18 L-2 14" stroke="#fde6d2" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <g transform="translate(68, 62)">
            <circle cx="13" cy="8" r="5.8" fill="#fde6d2" />
            <rect x="7" y="4.5" width="12" height="2.8" rx="1" fill="#dc2626" />
            <path d="M7 14 H19 L20 27 H6 Z" fill="#ef4444" />
            <path d="M9 27 L6 37 M17 27 L20 37" stroke="#334155" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M17 16 L24 6" stroke="#fde6d2" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g transform="translate(65, 38)">
            <circle cx="14" cy="7" r="5.5" fill="#fde6d2" />
            <rect x="8.5" y="4" width="11" height="2.6" rx="1" fill="#dc2626" />
            <path d="M9 13 H19 L20 24 H8 Z" fill="#ffffff" />
            <path d="M10 24 L8 32 M18 24 L20 32" stroke="#1e293b" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M9 14 L-6 6" stroke="#fde6d2" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* 2. LOMBA BALAP KARUNG — 3 BARIS SEBELAH-SEBELAH (TENGAH) */}
        <g transform="translate(455, 72)">
          <g transform="translate(0, 10)">
            <g className="eko-karung-hop-1">
              <circle cx="20" cy="10" r="7.5" fill="#fde6d2" />
              <rect x="12.5" y="5.5" width="15" height="3.2" rx="1" fill="#dc2626" />
              <path d="M12.5 7 L6 10" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 18 H28 L30 31 H10 Z" fill="#dc2626" />
              <path d="M11 22 L8 32 M29 22 L32 32" stroke="#fde6d2" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M7 30 Q20 27 33 30 L36 60 Q20 65 4 60 Z" fill="#c2955b" stroke="#8c6230" strokeWidth="1.4" />
              <line x1="11" y1="42" x2="29" y2="42" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="10" y1="51" x2="30" y2="51" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
            </g>
          </g>

          <g transform="translate(86, 6)">
            <g className="eko-karung-hop-2">
              <circle cx="20" cy="10" r="7.5" fill="#fde6d2" />
              <rect x="12.5" y="5.5" width="15" height="3.2" rx="1" fill="#dc2626" />
              <path d="M12.5 7 L6 9" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 18 H28 L30 31 H10 Z" fill="#ffffff" />
              <path d="M11 22 L8 32 M29 22 L32 32" stroke="#fde6d2" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M7 30 Q20 27 33 30 L36 60 Q20 65 4 60 Z" fill="#cfa368" stroke="#8c6230" strokeWidth="1.4" />
              <line x1="11" y1="42" x2="29" y2="42" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="10" y1="51" x2="30" y2="51" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
            </g>
          </g>

          <g transform="translate(172, 10)">
            <g className="eko-karung-hop-3">
              <circle cx="20" cy="10" r="7.5" fill="#fde6d2" />
              <rect x="12.5" y="5.5" width="15" height="3.2" rx="1" fill="#dc2626" />
              <path d="M12.5 7 L6 10" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 18 H28 L30 31 H10 Z" fill="#ef4444" />
              <path d="M11 22 L8 32 M29 22 L32 32" stroke="#fde6d2" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M7 30 Q20 27 33 30 L36 60 Q20 65 4 60 Z" fill="#b8894f" stroke="#8c6230" strokeWidth="1.4" />
              <line x1="11" y1="42" x2="29" y2="42" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="10" y1="51" x2="30" y2="51" stroke="#9e7139" strokeWidth="1" strokeDasharray="3 3" />
            </g>
          </g>
        </g>

        {/* 3. LOMBA TARIK TAMBANG (SISI KANAN) */}
        <g transform="translate(810, 80)">
          <g className="eko-tambang-tug">
            <line x1="14" y1="42" x2="262" y2="42" stroke="#e2ba78" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="14" y1="42" x2="262" y2="42" stroke="#9e7139" strokeWidth="2" strokeDasharray="5 5" />
            <path d="M138 42 L133 60 L139 56 L144 61 Z" fill="#dc2626" />
            <circle cx="138" cy="42" r="3.5" fill="#ef4444" />

            <g transform="translate(22, 8) rotate(-14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#ffffff" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#dc2626" />
              <path d="M10 33 L6 52 M18 33 L24 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M18 22 L30 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>
            <g transform="translate(56, 8) rotate(-14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#ffffff" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#ef4444" />
              <path d="M10 33 L6 52 M18 33 L24 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M18 22 L30 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>
            <g transform="translate(90, 8) rotate(-14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#dc2626" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#dc2626" />
              <path d="M10 33 L6 52 M18 33 L24 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M18 22 L30 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>

            <g transform="translate(158, 8) rotate(14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#dc2626" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#ffffff" />
              <path d="M10 33 L4 52 M18 33 L22 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M10 22 L-2 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>
            <g transform="translate(192, 8) rotate(14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#dc2626" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#f8fafc" />
              <path d="M10 33 L4 52 M18 33 L22 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M10 22 L-2 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>
            <g transform="translate(226, 8) rotate(14 14 45)">
              <circle cx="14" cy="8" r="6.5" fill="#fde6d2" />
              <rect x="7.5" y="4.5" width="13" height="2.8" rx="1" fill="#dc2626" />
              <path d="M8 15 H20 L22 33 H6 Z" fill="#ffffff" />
              <path d="M10 33 L4 52 M18 33 L22 52" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M10 22 L-2 30" stroke="#fde6d2" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
