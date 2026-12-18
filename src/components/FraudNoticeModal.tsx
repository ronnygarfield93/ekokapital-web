"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  X,
  ZoomIn,
} from "lucide-react";
import type { Lang, NoticeItem } from "@/lib/types";
import { dictionary, pickLang } from "@/lib/i18n";

interface FraudNoticeModalProps {
  notices: NoticeItem[];
  lang: Lang;
}

const SESSION_DISMISS_KEY = "ek_notice_dismissed_v1";
const AUTO_SLIDE_INTERVAL_MS = 5000;

export function FraudNoticeModal({ notices, lang }: FraudNoticeModalProps) {
  const activeNotices = notices.filter((n) => n.active === 1);
  const autoModalNotices = activeNotices.filter((n) => n.show_as_modal === 1);

  const [open, setOpen] = useState(false);
  const [modalList, setModalList] = useState<NoticeItem[]>(autoModalNotices);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (autoModalNotices.length === 0) return;
    try {
      const seen = sessionStorage.getItem(SESSION_DISMISS_KEY);
      if (!seen) {
        setModalList(autoModalNotices);
        setActiveIdx(0);
        setOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoModalNotices.length]);

  const activeItems = modalList.length > 0 ? modalList : activeNotices;
  const slideCount = activeItems.length;

  // Auto-slide every 5s when there are multiple banners (pauses on hover or while image lightbox is open)
  useEffect(() => {
    if (!open || slideCount <= 1 || isPaused || zoomedImage) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slideCount);
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [open, slideCount, isPaused, zoomedImage, activeIdx]);

  // Escape key closes zoomed image first, then closes modal
  useEffect(() => {
    if (!open && !zoomedImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (zoomedImage) {
        setZoomedImage(null);
      } else if (open) {
        setOpen(false);
        try {
          sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
        } catch {
          // Ignore
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, zoomedImage]);

  // Lock background page scroll while modal or lightbox is open (prevents iOS rubber-band scroll behind modal)
  useEffect(() => {
    if (!open && !zoomedImage) return;
    document.documentElement.classList.add("overflow-hidden");
    return () => {
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, [open, zoomedImage]);

  if (activeNotices.length === 0) return null;

  const t = dictionary[lang];

  const openDetails = (startIndex = 0) => {
    setModalList(activeNotices);
    setActiveIdx(Math.min(startIndex, Math.max(0, activeNotices.length - 1)));
    setZoomedImage(null);
    setOpen(true);
  };

  const dismiss = () => {
    setZoomedImage(null);
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
    } catch {
      // Ignore
    }
  };

  const safeIdx = Math.min(activeIdx, activeItems.length - 1);
  const currentNotice = activeItems[safeIdx] ?? activeNotices[0];
  const currentTitle = pickLang(lang, currentNotice.title_id, currentNotice.title_en);
  const currentBody = pickLang(lang, currentNotice.body_id, currentNotice.body_en);
  const currentCtaLabel = pickLang(
    lang,
    currentNotice.cta_label_id,
    currentNotice.cta_label_en
  );

  const goPrev = () => {
    setActiveIdx((prev) => (prev === 0 ? activeItems.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIdx((prev) => (prev + 1) % activeItems.length);
  };

  const renderTickerSet = (prefix: string, ariaHidden?: boolean) => (
    <div
      key={prefix}
      aria-hidden={ariaHidden}
      className="inline-flex items-center gap-10 pr-10"
    >
      {activeNotices.map((item, idx) => {
        const itemTitle = pickLang(lang, item.title_id, item.title_en);
        const itemBody = pickLang(lang, item.body_id, item.body_en);
        return (
          <span key={`${prefix}-${item.id}`} className="inline-flex items-center gap-3">
            {idx > 0 && (
              <span className="text-amber-500/80" aria-hidden="true">
                ●
              </span>
            )}
            <button
              type="button"
              tabIndex={ariaHidden ? -1 : 0}
              onClick={() => openDetails(idx)}
              className="text-left hover:underline"
            >
              <strong className="font-bold">{itemTitle}:</strong> {itemBody}
            </button>
          </span>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Slim non-intrusive top alert strip cycling ALL active notices */}
      <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50 via-amber-100/70 to-amber-50 text-amber-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="eko-marquee-wrapper flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            {activeNotices.length > 1 && (
              <span className="hidden shrink-0 rounded bg-amber-200/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-950 sm:inline-block">
                {activeNotices.length} {lang === "en" ? "Alerts" : "Info"}
              </span>
            )}
            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div className="eko-marquee-track items-center whitespace-nowrap font-medium">
                {renderTickerSet("set-a", false)}
                {renderTickerSet("set-b", true)}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openDetails(0)}
            className="shrink-0 rounded-md bg-amber-200/80 px-2.5 py-1 font-semibold text-amber-950 transition hover:bg-amber-300/80"
          >
            {lang === "en" ? "Details" : "Detail"}
          </button>
        </div>
      </div>

      {/* Single clean modal (shown once per session) with auto-slide & manual Prev/Next navigation */}
      {open && currentNotice && (
        <div
          className="eko-modal-safe fixed inset-x-0 top-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fraud-notice-title"
        >
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="eko-liquid-dropdown eko-modal-card relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 bg-navy-900 px-4 py-3 text-white sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 sm:h-9 sm:w-9">
                  <ShieldAlert className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-300 sm:text-[11px]">
                      {currentNotice.type === "announcement"
                        ? lang === "en"
                          ? "Official Announcement"
                          : "Pengumuman Resmi"
                        : t.common.fraudWarningBadge}
                    </span>
                    {activeItems.length > 1 && (
                      <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {safeIdx + 1} / {activeItems.length}
                      </span>
                    )}
                  </div>
                  <h2
                    id="fraud-notice-title"
                    className="line-clamp-2 text-sm font-bold leading-snug text-white sm:text-base"
                  >
                    {currentTitle}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={dismiss}
                aria-label={t.common.close}
                className="shrink-0 rounded-lg p-1.5 text-navy-200 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:py-5"
            >
              {currentNotice.image_url && (
                <button
                  type="button"
                  onClick={() =>
                    setZoomedImage({
                      src: currentNotice.image_url!,
                      alt: currentTitle,
                    })
                  }
                  aria-label={
                    lang === "en"
                      ? `Zoom image: ${currentTitle}`
                      : `Perbesar gambar: ${currentTitle}`
                  }
                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left focus:outline-none focus:ring-2 focus:ring-navy-500"
                >
                  <img
                    src={currentNotice.image_url}
                    alt={currentTitle}
                    width={960}
                    height={540}
                    decoding="async"
                    className="h-auto max-h-48 w-full object-contain transition duration-300 group-hover:scale-[1.02] sm:max-h-72"
                  />
                  <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3 py-1 text-[11px] font-semibold text-white shadow backdrop-blur-sm transition group-hover:bg-navy-900">
                    <ZoomIn className="h-3.5 w-3.5 text-gold-300" />
                    {lang === "en" ? "Click to enlarge" : "Klik untuk memperbesar"}
                  </span>
                </button>
              )}

              <p className="whitespace-pre-line">{currentBody}</p>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                <p className="font-semibold">
                  {lang === "en"
                    ? "Official Verification Channels:"
                    : "Kanal Konfirmasi Resmi PT Ekokapital Sekuritas:"}
                </p>
                <ul className="mt-1.5 space-y-1">
                  <li>
                    • Website: <strong>https://ekokapital.com</strong>
                  </li>
                  <li>
                    • Customer Service: <strong>+62-21-57904588</strong> /{" "}
                    <strong>cs@ekokapital.com</strong>
                  </li>
                  <li>
                    • {lang === "en" ? "OJK Contact Center:" : "Kontak OJK:"}{" "}
                    <strong>157</strong> |{" "}
                    <strong>iasc.ojk.go.id</strong>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
              {activeItems.length > 1 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-slate-100"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    {lang === "en" ? "Prev" : "Sebelumnya"}
                  </button>

                  <div className="flex items-center gap-1.5 px-1" role="tablist" aria-label="Slide banner">
                    {activeItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeIdx}
                        aria-label={`${lang === "en" ? "Slide" : "Banner"} ${idx + 1}`}
                        onClick={() => setActiveIdx(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === safeIdx
                            ? "w-5 bg-navy-800"
                            : "w-2 bg-slate-300 hover:bg-slate-400"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-slate-100"
                  >
                    {lang === "en" ? "Next" : "Berikutnya"}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div />
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                {currentNotice.cta_url && currentCtaLabel && (
                  <a
                    href={currentNotice.cta_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-800 transition hover:bg-navy-50"
                  >
                    {currentCtaLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  className="rounded-lg bg-navy-800 px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-700"
                >
                  {t.common.fraudAcknowledge}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-screen lightbox overlay when clicking the banner image */}
      {zoomedImage && (
        <div
          data-lenis-prevent
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt}
          className="eko-modal-safe fixed inset-x-0 top-0 z-[60] flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            aria-label={t.common.close}
            className="eko-lightbox-close-safe absolute inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
            {lang === "en" ? "Close" : "Tutup"}
          </button>

          <img
            src={zoomedImage.src}
            alt={zoomedImage.alt}
            width={1200}
            height={800}
            decoding="async"
            onClick={(e) => e.stopPropagation()}
            className="h-auto max-h-[75dvh] max-w-[94vw] rounded-xl object-contain shadow-2xl sm:max-h-[84dvh]"
          />

          <p className="mt-3 max-w-2xl px-2 text-center text-xs font-medium text-slate-200">
            {zoomedImage.alt}
          </p>
        </div>
      )}
    </>
  );
}
