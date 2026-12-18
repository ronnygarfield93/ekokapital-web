"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import type { MorphState } from "./MorphSubmitButton";

interface MorphDownloadButtonProps {
  href: string;
  label: string;
  variant?: "navy" | "gold" | "outline";
  size?: "md" | "sm" | "xs";
  isEn?: boolean;
  className?: string;
}

const HEAVY_INSTALLER_RE = /\.(exe|msi|dmg|pkg)(\?|$)/i;
const MIN_SPIN_MS = 700;
const CHECK_LEAD_MS = 480;
const RESET_AFTER_SUCCESS_MS = 1300;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseFilenameFromHeader(disposition: string | null, fallbackUrl: string): string {
  if (disposition) {
    const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8Match?.[1]) {
      try {
        return decodeURIComponent(utf8Match[1].trim());
      } catch {
        // fallback below
      }
    }
    const asciiMatch = disposition.match(/filename="([^"]+)"/i);
    if (asciiMatch?.[1]) {
      return asciiMatch[1].trim();
    }
  }
  const cleanPath = fallbackUrl.split("?")[0];
  return cleanPath.split("/").pop() || "dokumen-ekokapital";
}

export function MorphDownloadButton({
  href,
  label,
  variant = "navy",
  size = "sm",
  isEn = false,
  className = "",
}: MorphDownloadButtonProps) {
  const [state, setState] = useState<MorphState>("idle");
  const [errorTip, setErrorTip] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resetAfter = (ms: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setState("idle");
      setErrorTip(null);
    }, ms);
  };

  const triggerNativeDownload = (url: string, openBlank: boolean) => {
    const a = document.createElement("a");
    a.href = url;
    if (openBlank) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (state !== "idle") return;

    setErrorTip(null);
    setState("loading");

    const isLocalUpload = href.startsWith("/api/uploads/");
    const isHeavyInstaller = HEAVY_INSTALLER_RE.test(href);

    if (isLocalUpload && !isHeavyInstaller) {
      try {
        const [res] = await Promise.all([
          fetch(href, { credentials: "same-origin" }),
          sleep(MIN_SPIN_MS),
        ]);
        if (!mountedRef.current) return;

        if (!res.ok) {
          let msg = isEn ? "Download failed" : "Gagal mengunduh";
          if (res.status === 429) {
            const errJson = await res.json().catch(() => null);
            msg =
              errJson?.error ||
              (isEn
                ? "Download limit reached. Try again later."
                : "Batas unduhan tercapai. Coba lagi nanti.");
          }
          setErrorTip(msg);
          setState("error");
          resetAfter(2400);
          return;
        }

        const blob = await res.blob();
        if (!mountedRef.current) return;

        const filename = parseFilenameFromHeader(
          res.headers.get("content-disposition"),
          href
        );
        const blobUrl = URL.createObjectURL(blob);

        // Show green checkmark morph first, then trigger save right after the checkmark completes
        setState("success");
        await sleep(CHECK_LEAD_MS);
        if (!mountedRef.current) {
          URL.revokeObjectURL(blobUrl);
          return;
        }

        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15_000);

        resetAfter(RESET_AFTER_SUCCESS_MS);
      } catch {
        if (!mountedRef.current) return;
        setErrorTip(isEn ? "Network error" : "Gangguan jaringan");
        setState("error");
        resetAfter(2200);
      }
      return;
    }

    // External URL or large local installer (.exe / .dmg):
    // Play full morph animation (spinner -> green checkmark) first, then start download / open tab.
    await sleep(MIN_SPIN_MS);
    if (!mountedRef.current) return;

    setState("success");
    await sleep(CHECK_LEAD_MS);
    if (!mountedRef.current) return;

    triggerNativeDownload(href, !isLocalUpload);
    resetAfter(RESET_AFTER_SUCCESS_MS);
  };

  const isIdle = state === "idle";
  const isLoading = state === "loading";
  const isSuccess = state === "success";
  const isError = state === "error";

  const sizeCls =
    size === "md"
      ? "eko-morph-btn-md text-sm"
      : size === "xs"
        ? "eko-morph-btn-xs text-xs"
        : "eko-morph-btn-sm text-xs";

  const iconSizeCls = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const spinnerSizeCls = size === "md" ? "h-5 w-5" : "h-4 w-4";

  const idleSurfaceCls =
    variant === "gold"
      ? "bg-eko-gold-gradient eko-btn-shine font-bold text-navy-950 shadow-lg shadow-gold-500/25"
      : variant === "outline"
        ? "border border-navy-200 bg-white font-semibold text-navy-800 shadow-xs hover:border-navy-400 hover:bg-navy-50"
        : "bg-eko-navy-btn eko-btn-shine font-semibold text-white shadow-sm";

  const activeSurfaceCls = isSuccess
    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
    : isError
      ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30 eko-morph-error-shake"
      : isLoading
        ? variant === "gold"
          ? "bg-gold-500 text-navy-950 shadow-md cursor-wait"
          : "bg-navy-900 text-gold-300 shadow-md cursor-wait"
        : idleSurfaceCls;

  const downloadIconColor =
    variant === "gold"
      ? "text-navy-950"
      : variant === "outline"
        ? "text-gold-600"
        : "text-gold-300";

  return (
    <div className={`inline-flex flex-col items-end gap-1 ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        disabled={!isIdle}
        aria-busy={isLoading}
        aria-label={
          isLoading
            ? isEn
              ? "Downloading..."
              : "Mengunduh..."
            : isSuccess
              ? isEn
                ? "Download started"
                : "Unduhan dimulai"
              : isError
                ? errorTip || (isEn ? "Download failed" : "Gagal mengunduh")
                : label
        }
        title={errorTip ?? label}
        className={`eko-morph-btn shrink-0 focus:outline-none focus:ring-2 focus:ring-navy-500/40 ${sizeCls} ${
          isIdle ? "eko-morph-idle" : "eko-morph-circle"
        } ${activeSurfaceCls}`}
      >
        {isIdle && (
          <span className="inline-flex items-center gap-1.5">
            <Download className={`${iconSizeCls} shrink-0 ${downloadIconColor}`} />
            <span>{label}</span>
          </span>
        )}

        {isLoading && (
          <svg
            viewBox="0 0 24 24"
            className={`eko-morph-spinner ${spinnerSizeCls}`}
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="2.8"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        )}

        {isSuccess && (
          <svg
            viewBox="0 0 24 24"
            className={`eko-morph-icon-pop ${spinnerSizeCls}`}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="eko-morph-check-path"
            />
          </svg>
        )}

        {isError && (
          <svg
            viewBox="0 0 24 24"
            className={`eko-morph-icon-pop ${spinnerSizeCls}`}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7 7l10 10M17 7L7 17"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {errorTip && (
        <span
          role="alert"
          className="max-w-[220px] text-right text-[11px] font-medium text-rose-700"
        >
          {errorTip}
        </span>
      )}
    </div>
  );
}
