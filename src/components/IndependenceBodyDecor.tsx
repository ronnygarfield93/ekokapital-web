interface IndependenceBodyDecorProps {
  variant: "light-section" | "dark-section";
}

export function IndependenceBodyDecor({ variant }: IndependenceBodyDecorProps) {
  // Gaya 2 (Meriah 17-an): Keep light Body sections crisp & uncluttered
  if (variant === "light-section") {
    return null;
  }

  // Dark Navy Section (Tata Kelola & Kepatuhan OJK): Classic 17 Agustus Red-White Triangular Bunting Flags
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-14 w-full"
      viewBox="0 0 1160 54"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 4 Q290 32 580 6 Q870 32 1160 6"
        stroke="rgba(235,208,130,0.65)"
        strokeWidth="1.6"
      />
      <polygon points="60,10 96,15 74,36" fill="#dc2626" opacity="0.92" />
      <polygon points="122,16 158,19 138,40" fill="#ffffff" opacity="0.94" />
      <polygon points="186,20 222,22 203,43" fill="#dc2626" opacity="0.92" />
      <polygon points="252,22 288,22 270,43" fill="#ffffff" opacity="0.94" />
      <polygon points="318,20 354,18 338,40" fill="#dc2626" opacity="0.92" />
      <polygon points="384,17 420,14 405,35" fill="#ffffff" opacity="0.94" />
      <polygon points="450,12 486,9 472,30" fill="#dc2626" opacity="0.92" />
      <polygon points="642,10 678,15 656,36" fill="#ffffff" opacity="0.94" />
      <polygon points="706,16 742,19 722,40" fill="#dc2626" opacity="0.92" />
      <polygon points="770,20 806,22 787,43" fill="#ffffff" opacity="0.94" />
      <polygon points="836,22 872,22 854,43" fill="#dc2626" opacity="0.92" />
      <polygon points="902,20 938,18 922,40" fill="#ffffff" opacity="0.94" />
      <polygon points="968,17 1004,14 989,35" fill="#dc2626" opacity="0.92" />
      <polygon points="1034,12 1070,9 1056,30" fill="#ffffff" opacity="0.94" />
    </svg>
  );
}
