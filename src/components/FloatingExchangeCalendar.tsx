"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { pickLang } from "@/lib/i18n";
import { isIdxMarketOpen } from "@/lib/idx-market-hours";
import type { ExchangeHolidayItem, Lang } from "@/lib/types";

interface FloatingExchangeCalendarProps {
  holidays: ExchangeHolidayItem[];
  todayIso: string;
  serverNowMs: number;
  initialMarketOpen: boolean;
  lang: Lang;
}

const DISMISSED_KEY = "eko_float_cal_dismissed_v1";

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAYS_SHORT_ID = ["M", "S", "S", "R", "K", "J", "S"];
const DAYS_SHORT_EN = ["S", "M", "T", "W", "T", "F", "S"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y || 2026, m: m || 1, d: d || 1 };
}

function getDow(y: number, m: number, d: number): number {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function FloatingExchangeCalendar({
  holidays,
  todayIso,
  serverNowMs,
  initialMarketOpen,
  lang,
}: FloatingExchangeCalendarProps) {
  const pathname = usePathname();
  const isEn = lang === "en";
  const today = parseIso(todayIso);

  // Option 2: open once on first desktop visit in session; stays collapsed after dismiss & on mobile
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState<boolean>(initialMarketOpen);
  const [viewYear, setViewYear] = useState<number>(today.y);
  const [viewMonth, setViewMonth] = useState<number>(today.m - 1); // 0-indexed
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const clockOffsetRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const dismissed = window.sessionStorage.getItem(DISMISSED_KEY) === "1";
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop && !dismissed) {
        setIsOpen(true);
      }
    } catch {
      // Ignore storage restriction errors
    }
  }, []);

  useEffect(() => {
    if (clockOffsetRef.current === null) {
      clockOffsetRef.current = serverNowMs - Date.now();
    }
    const holidayDates = holidays.map((h) => h.holiday_date);
    const syncMarket = () => {
      const syncedNow = new Date(Date.now() + (clockOffsetRef.current ?? 0));
      setMarketOpen(isIdxMarketOpen(holidayDates, syncedNow));
    };
    syncMarket();
    const timer = setInterval(syncMarket, 30_000);
    return () => clearInterval(timer);
  }, [holidays, serverNowMs]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        try {
          window.sessionStorage.setItem(DISMISSED_KEY, "1");
        } catch {
          // Ignore storage errors
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const holidayMap = useMemo(() => {
    const map = new Map<string, ExchangeHolidayItem>();
    for (const h of holidays) {
      map.set(h.holiday_date, h);
    }
    return map;
  }, [holidays]);

  // Hide on the dedicated full calendar page to avoid duplicate calendars
  if (!mounted || pathname === "/layanan/kalender-bursa") {
    return null;
  }

  const monthNames = isEn ? MONTHS_EN : MONTHS_ID;
  const monthShorts = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  const dayShorts = isEn ? DAYS_SHORT_EN : DAYS_SHORT_ID;

  const firstDow = getDow(viewYear, viewMonth + 1, 1);
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  const monthPrefix = `${viewYear}-${pad2(viewMonth + 1)}-`;
  const monthHolidays = holidays.filter((h) =>
    h.holiday_date.startsWith(monthPrefix)
  );
  const selectedHoliday = selectedIso ? holidayMap.get(selectedIso) ?? null : null;

  const handleClose = () => {
    setIsOpen(false);
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handlePrevMonth = () => {
    setSelectedIso(null);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedIso(null);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="eko-float-safe pointer-events-none fixed z-40">
      {/* Animated Popover Calendar Card */}
      <aside
        aria-label={isEn ? "IDX Holiday Calendar Widget" : "Widget Kalender Libur Bursa BEI"}
        aria-hidden={!isOpen}
        className={`eko-liquid-card eko-float-cal-panel w-[244px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl shadow-2xl shadow-navy-950/25 sm:w-[252px] ${
          isOpen ? "eko-float-cal-panel-open" : "eko-float-cal-panel-closed"
        }`}
      >
          {/* Compact Header */}
          <div className="bg-eko-hero relative flex items-center justify-between gap-2 px-3 py-2 text-white">
            <div className="eko-liquid-hero-sheen pointer-events-none absolute inset-0" />
            <div
              title={
                marketOpen
                  ? isEn
                    ? "IDX Regular Market is currently open (WIB)"
                    : "Pasar Reguler BEI sedang buka (WIB)"
                  : isEn
                    ? "IDX Regular Market is closed or on holiday"
                    : "Pasar Reguler BEI sedang tutup atau libur"
              }
              className={`relative inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                marketOpen
                  ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                  : "border-rose-300 bg-rose-100 text-rose-900"
              }`}
            >
              {isEn ? "INDONESIA STOCK EXCHANGE" : "BURSA EFEK INDONESIA"}
            </div>
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleClose}
              aria-label={isEn ? "Minimize calendar" : "Tutup kalender mini"}
              className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:bg-white/20 active:scale-90"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Compact Calendar Body */}
          <div className="space-y-2 p-2.5 text-xs">
            {/* Month Switcher */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                tabIndex={isOpen ? 0 : -1}
                onClick={handlePrevMonth}
                aria-label={isEn ? "Previous month" : "Bulan sebelumnya"}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-navy-900 transition hover:bg-slate-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs font-bold text-navy-900">
                {monthNames[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                tabIndex={isOpen ? 0 : -1}
                onClick={handleNextMonth}
                aria-label={isEn ? "Next month" : "Bulan berikutnya"}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-navy-900 transition hover:bg-slate-50"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-bold text-black">
              {dayShorts.map((d, idx) => (
                <div
                  key={`${d}-${idx}`}
                  className={idx === 0 ? "text-rose-600" : "text-black"}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Day Grid */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: firstDow }).map((_, idx) => (
                <div key={`e-${idx}`} className="h-6 rounded" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(dayNum)}`;
                const dow = getDow(viewYear, viewMonth + 1, dayNum);
                const isWeekend = dow === 0 || dow === 6;
                const hol = holidayMap.get(iso);
                const isToday = iso === todayIso;
                const isSel = iso === selectedIso;

                let cellCls =
                  "border-slate-200/70 bg-white/80 text-navy-900 hover:bg-white";
                if (isToday) {
                  cellCls = "border-navy-900 bg-navy-900 font-bold text-white";
                } else if (hol) {
                  cellCls =
                    hol.category === "joint"
                      ? "border-amber-300 bg-amber-100 font-bold text-amber-900"
                      : "border-rose-300 bg-rose-100 font-bold text-rose-800";
                } else if (dow === 0) {
                  cellCls = "border-slate-200/50 bg-rose-50/50 font-semibold text-rose-600";
                } else if (isWeekend) {
                  cellCls = "border-slate-200/50 bg-slate-100/80 text-slate-600";
                }

                return (
                  <button
                    key={iso}
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-label={`${dayNum} ${monthNames[viewMonth]} ${viewYear}`}
                    onClick={() => setSelectedIso(iso)}
                    title={
                      hol
                        ? pickLang(lang, hol.title_id, hol.title_en)
                        : isWeekend
                          ? isEn
                            ? "Weekend"
                            : "Akhir Pekan"
                          : isEn
                            ? "Trading Day"
                            : "Hari Bursa"
                    }
                    className={`flex h-6 items-center justify-center rounded border text-[11px] transition ${cellCls} ${
                      isSel ? "ring-2 ring-gold-400" : ""
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            {/* Compact Info Box */}
            <div className="space-y-0.5 rounded-xl border border-slate-200/80 bg-white/90 px-2.5 py-2 text-[11px]">
              {selectedHoliday ? (
                <>
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className="font-mono text-rose-700">
                      {selectedHoliday.holiday_date}
                    </span>
                    <span
                      className={
                        selectedHoliday.category === "joint"
                          ? "text-amber-700"
                          : "text-rose-700"
                      }
                    >
                      {selectedHoliday.category === "joint"
                        ? isEn
                          ? "Joint Leave"
                          : "Cuti Bersama"
                        : isEn
                          ? "National"
                          : "Nasional"}
                    </span>
                  </div>
                  <p className="truncate font-bold text-navy-900">
                    {pickLang(
                      lang,
                      selectedHoliday.title_id,
                      selectedHoliday.title_en
                    )}
                  </p>
                </>
              ) : monthHolidays.length === 0 ? (
                <p className="text-slate-600">
                  {isEn
                    ? `No IDX holidays in ${monthNames[viewMonth]}.`
                    : `Tidak ada libur di ${monthNames[viewMonth]}.`}
                </p>
              ) : (
                monthHolidays.slice(0, 3).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate font-semibold text-navy-900">
                      {pickLang(lang, h.title_id, h.title_en)}
                    </span>
                    <span className="shrink-0 font-mono font-bold text-rose-700">
                      {Number(h.holiday_date.slice(8))} {monthShorts[viewMonth]}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Clean Footer Edge */}
            <div className="flex items-center justify-between pt-0.5 text-[11px]">
              <span className="font-medium text-slate-600">08:45–16:15 WIB</span>
              <Link
                href="/layanan/kalender-bursa"
                tabIndex={isOpen ? 0 : -1}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 font-bold text-white transition hover:bg-navy-800"
              >
                <span>{isEn ? "Full" : "Lengkap"}</span>
                <ArrowRight className="h-3 w-3 text-gold-300" />
              </Link>
            </div>
          </div>
      </aside>

      {/* Animated Collapsed 40x40 Corner Icon */}
      <button
        type="button"
        tabIndex={isOpen ? -1 : 0}
        aria-hidden={isOpen}
        onClick={() => setIsOpen(true)}
        aria-label={
          isEn ? "Open IDX Holiday Calendar" : "Buka Kalender Libur Bursa BEI"
        }
        title={
          marketOpen
            ? isEn
              ? "IDX Holiday Calendar — Market Open"
              : "Kalender Libur Bursa BEI — Jam Perdagangan Aktif"
            : isEn
              ? "IDX Holiday Calendar — Market Closed / Holiday"
              : "Kalender Libur Bursa BEI — Tutup / Libur"
        }
        className={`eko-float-cal-fab absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-gold-400/75 bg-navy-900 text-gold-300 shadow-lg shadow-navy-950/30 hover:bg-navy-800 ${
          isOpen ? "eko-float-cal-fab-hidden" : "eko-float-cal-fab-visible"
        }`}
      >
        <CalendarDays className="h-4 w-4" />
        <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
          {marketOpen && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          )}
          <span
            className={`relative inline-flex h-3 w-3 rounded-full border-2 border-white ${
              marketOpen ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
