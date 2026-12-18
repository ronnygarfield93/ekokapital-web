"use client";

import { Send } from "lucide-react";

export type MorphState = "idle" | "loading" | "success" | "error";

interface MorphSubmitButtonProps {
  state: MorphState;
  label: string;
  loadingLabel: string;
  successLabel: string;
  errorLabel: string;
}

export function MorphSubmitButton({
  state,
  label,
  loadingLabel,
  successLabel,
  errorLabel,
}: MorphSubmitButtonProps) {
  const isIdle = state === "idle";
  const isLoading = state === "loading";
  const isSuccess = state === "success";
  const isError = state === "error";

  const ariaLabel = isLoading
    ? loadingLabel
    : isSuccess
      ? successLabel
      : isError
        ? errorLabel
        : label;

  const surfaceCls = isSuccess
    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
    : isError
      ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30 eko-morph-error-shake"
      : isLoading
        ? "bg-navy-900 text-gold-300 shadow-lg shadow-navy-900/25 cursor-wait"
        : "bg-eko-navy-btn eko-btn-shine text-white shadow-sm";

  return (
    <div className="flex items-center">
      <button
        type="submit"
        disabled={!isIdle}
        aria-busy={isLoading}
        aria-label={ariaLabel}
        className={`eko-morph-btn eko-morph-btn-md text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-navy-500/40 ${
          isIdle ? "eko-morph-idle" : "eko-morph-circle"
        } ${surfaceCls}`}
      >
        {isIdle && (
          <span className="inline-flex items-center gap-2">
            <Send className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </span>
        )}

        {isLoading && (
          <svg
            viewBox="0 0 24 24"
            className="eko-morph-spinner h-5 w-5"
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
            className="eko-morph-icon-pop h-5 w-5"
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
            className="eko-morph-icon-pop h-5 w-5"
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
    </div>
  );
}
