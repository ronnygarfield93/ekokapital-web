import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({ variant = "dark", compact = false }: BrandLogoProps) {
  const heightClass = compact
    ? "h-7 sm:h-8"
    : variant === "light"
      ? "h-8 sm:h-9"
      : "h-9 sm:h-10";

  return (
    <span
      className={`eko-logo-shimmer select-none ${
        variant === "light" ? "eko-logo-shimmer-light" : "eko-logo-shimmer-dark"
      }`}
    >
      <img
        src="/images/logo-ekokapital.png"
        alt="PT Ekokapital Sekuritas"
        width={510}
        height={120}
        decoding="async"
        className={`${heightClass} block w-auto object-contain ${
          variant === "light" ? "brightness-0 invert" : ""
        }`}
      />
    </span>
  );
}
