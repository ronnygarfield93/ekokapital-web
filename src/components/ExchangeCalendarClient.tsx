"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
} from "lucide-react";
import { pickLang } from "@/lib/i18n";
import { isIdxMarketOpen } from "@/lib/idx-market-hours";
import type { ExchangeHolidayItem, Lang } from "@/lib/types";

interface ExchangeCalendarClientProps {
  holidays: ExchangeHolidayItem[];
  todayIso: string;
  serverNowMs: number;
  initialMarketOpen: boolean;
  lang: Lang;
}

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

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const DAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DAYS_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const DAYS_SHORT_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseIsoParts(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y || 2026, m: m || 1, d: d || 1 };
}

function getDayOfWeek(y: number, m: number, d: number): number {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function ExchangeCalendarClient({
  holidays,
  todayIso,
  serverNowMs,
  initialMarketOpen,
  lang,
}: ExchangeCalendarClientProps) {
  const isEn = lang === "en";
  const todayParts = parseIsoParts(todayIso);
  const [marketOpen, setMarketOpen] = useState<boolean>(initialMarketOpen);
  const clockOffsetRef = useRef<number | null>(null);

  useEffect(() => {
    if (clockOffsetRef.current === null) {
      clockOffsetRef.current = serverNowMs - Date.now();
    }
    const holidayDates = holidays.map((h) => h.holiday_date);
    const sync = () => {
      const syncedNow = new Date(Date.now() + (clockOffsetRef.current ?? 0));
      setMarketOpen(isIdxMarketOpen(holidayDates, syncedNow));
    };
    sync();
    const timer = setInterval(sync, 30_000);
    return () => clearInterval(timer);
  }, [holidays, serverNowMs]);

  const availableYears = useMemo(() => {
    const yearSet = new Set<number>([todayParts.y]);
    for (const h of holidays) {
      const y = Number(h.holiday_date.slice(0, 4));
      if (Number.isInteger(y)) yearSet.add(y);
    }
    return Array.from(yearSet).sort((a, b) => a - b);
  }, [holidays, todayParts.y]);

  const [selectedYear, setSelectedYear] = useState<number>(todayParts.y);
  const [selectedMonth, setSelectedMonth] = useState<number>(todayParts.m - 1); // 0-indexed
  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"all" | "national" | "joint">("all");

  const monthNames = isEn ? MONTHS_EN : MONTHS_ID;
  const monthShorts = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  const dayNames = isEn ? DAYS_EN : DAYS_ID;
  const dayShorts = isEn ? DAYS_SHORT_EN : DAYS_SHORT_ID;

  const formatDate = (iso: string) => {
    const { y, m, d } = parseIsoParts(iso);
    return isEn ? `${monthNames[m - 1]} ${d}, ${y}` : `${d} ${monthNames[m - 1]} ${y}`;
  };

  const getDayName = (iso: string) => {
    const { y, m, d } = parseIsoParts(iso);
    return dayNames[getDayOfWeek(y, m, d)];
  };

  const holidayMap = useMemo(() => {
    const map = new Map<string, ExchangeHolidayItem>();
    for (const h of holidays) {
      map.set(h.holiday_date, h);
    }
    return map;
  }, [holidays]);

  const todayHoliday = holidayMap.get(todayIso) ?? null;
  const todayDow = getDayOfWeek(todayParts.y, todayParts.m, todayParts.d);
  const isTodayWeekend = todayDow === 0 || todayDow === 6;

  const yearHolidays = useMemo(
    () =>
      holidays
        .filter((h) => h.holiday_date.startsWith(`${selectedYear}-`))
        .sort((a, b) => a.holiday_date.localeCompare(b.holiday_date)),
    [holidays, selectedYear]
  );

  const monthHolidays = useMemo(() => {
    const prefix = `${selectedYear}-${pad2(selectedMonth + 1)}-`;
    return yearHolidays.filter((h) => h.holiday_date.startsWith(prefix));
  }, [yearHolidays, selectedYear, selectedMonth]);

  const filteredYearHolidays = useMemo(
    () =>
      yearHolidays.filter(
        (h) => categoryFilter === "all" || h.category === categoryFilter
      ),
    [yearHolidays, categoryFilter]
  );

  const firstDayOfMonth = getDayOfWeek(selectedYear, selectedMonth + 1, 1);
  const daysInMonth = new Date(Date.UTC(selectedYear, selectedMonth + 1, 0)).getUTCDate();

  const handlePrevMonth = () => {
    setSelectedDateIso(null);
    if (selectedMonth === 0) {
      if (availableYears.includes(selectedYear - 1)) {
        setSelectedYear(selectedYear - 1);
        setSelectedMonth(11);
      } else {
        setSelectedMonth(11);
      }
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDateIso(null);
    if (selectedMonth === 11) {
      if (availableYears.includes(selectedYear + 1)) {
        setSelectedYear(selectedYear + 1);
        setSelectedMonth(0);
      } else {
        setSelectedMonth(0);
      }
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const handleGoToday = () => {
    setSelectedYear(todayParts.y);
    setSelectedMonth(todayParts.m - 1);
    setSelectedDateIso(todayIso);
  };

  const tradingSessions = isEn
    ? [
        { label: "Pre-Opening", time: "08:45 – 08:59", accent: false },
        { label: "Session I (Mon – Thu)", time: "09:00 – 12:00", accent: false },
        { label: "Session I (Friday)", time: "09:00 – 11:30", accent: false },
        { label: "Session II (Mon – Thu)", time: "13:30 – 15:49", accent: false },
        { label: "Session II (Friday)", time: "14:00 – 15:49", accent: false },
        { label: "Pre-Closing & Closing", time: "15:50 – 16:15", accent: true },
      ]
    : [
        { label: "Pra-Pembukaan", time: "08:45 – 08:59", accent: false },
        { label: "Sesi I (Senin – Kamis)", time: "09:00 – 12:00", accent: false },
        { label: "Sesi I (Jumat)", time: "09:00 – 11:30", accent: false },
        { label: "Sesi II (Senin – Kamis)", time: "13:30 – 15:49", accent: false },
        { label: "Sesi II (Jumat)", time: "14:00 – 15:49", accent: false },
        { label: "Pra-Penutupan & Penutupan", time: "15:50 – 16:15", accent: true },
      ];

  return (
    <div className="space-y-8">
      {/* Live Market Status Strip */}
      <div className="eko-liquid-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:px-7">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              marketOpen
                ? "bg-emerald-100 text-emerald-700"
                : "bg-rose-100 text-rose-700"
            }`}
          >
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold transition-colors ${
                  marketOpen
                    ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                    : "border-rose-300 bg-rose-100 text-rose-900"
                }`}
              >
                {todayHoliday
                  ? isEn
                    ? "IDX EXCHANGE HOLIDAY"
                    : "LIBUR BURSA BEI"
                  : isTodayWeekend
                    ? isEn
                      ? "WEEKEND — MARKET CLOSED"
                      : "AKHIR PEKAN — BURSA TUTUP"
                    : marketOpen
                      ? isEn
                        ? "IDX MARKET OPEN"
                        : "BURSA EFEK INDONESIA"
                      : isEn
                        ? "MARKET CLOSED (OUTSIDE TRADING HOURS)"
                        : "BURSA TUTUP (DI LUAR JAM PERDAGANGAN)"}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {getDayName(todayIso)}, {formatDate(todayIso)}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-navy-900">
              {todayHoliday
                ? pickLang(lang, todayHoliday.title_id, todayHoliday.title_en)
                : isTodayWeekend
                  ? isEn
                    ? "Indonesia Stock Exchange trading resumes on the next business day."
                    : "Perdagangan Bursa Efek Indonesia kembali dibuka pada hari kerja bursa berikutnya."
                  : marketOpen
                    ? isEn
                      ? "Regular market trading & T+2 settlement are currently active (WIB)."
                      : "Perdagangan Pasar Reguler dan penyelesaian transaksi (T+2) sedang berlangsung (WIB)."
                    : isEn
                      ? "Regular market trading is currently closed or on midday break (WIB)."
                      : "Perdagangan Pasar Reguler sedang tutup atau istirahat sesi (mengacu jam perdagangan WIB)."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => {
                setSelectedYear(yr);
                setSelectedDateIso(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedYear === yr
                  ? "bg-navy-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
              }`}
            >
              {isEn ? `Year ${yr}` : `Tahun ${yr}`}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Interactive Calendar + Side Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive Monthly Calendar */}
        <div className="eko-liquid-card space-y-5 rounded-3xl p-5 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
                {isEn ? `Interactive Calendar ${selectedYear}` : `Kalender Interaktif ${selectedYear}`}
              </p>
              <h2 className="mt-0.5 font-serif text-2xl font-bold text-navy-900">
                {monthNames[selectedMonth]} {selectedYear}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label={isEn ? "Previous month" : "Bulan sebelumnya"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-navy-800 transition hover:border-navy-300 hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="rounded-xl border border-gold-300/70 bg-gold-50/90 px-3 py-2 text-xs font-bold text-gold-800 transition hover:bg-gold-100"
              >
                {isEn ? "Today" : "Hari Ini"}
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label={isEn ? "Next month" : "Bulan berikutnya"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-navy-800 transition hover:border-navy-300 hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Month Quick Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {monthShorts.map((shortLabel, idx) => {
              const prefix = `${selectedYear}-${pad2(idx + 1)}-`;
              const hasHoliday = yearHolidays.some((h) =>
                h.holiday_date.startsWith(prefix)
              );
              const active = idx === selectedMonth;
              return (
                <button
                  key={shortLabel}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(idx);
                    setSelectedDateIso(null);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-navy-900 text-white shadow-sm"
                      : "border border-slate-200/80 bg-white/80 text-slate-600 hover:border-navy-300 hover:bg-white hover:text-navy-900"
                  }`}
                >
                  <span>{shortLabel}</span>
                  {hasHoliday && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-gold-400" : "bg-rose-500"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Day-of-week Header */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-black">
            {dayShorts.map((d, idx) => (
              <div
                key={d}
                className={`py-1 ${idx === 0 ? "text-rose-600" : "text-black"}`}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="h-12 rounded-xl bg-slate-100/40 sm:h-14"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${selectedYear}-${pad2(selectedMonth + 1)}-${pad2(dayNum)}`;
              const dow = getDayOfWeek(selectedYear, selectedMonth + 1, dayNum);
              const isWeekend = dow === 0 || dow === 6;
              const hol = holidayMap.get(iso);
              const isToday = iso === todayIso;
              const isSelected = iso === selectedDateIso;

              let cellCls =
                "border-slate-200/75 bg-white/85 text-navy-900 hover:border-navy-300 hover:bg-white";
              if (isToday) {
                cellCls =
                  "border-navy-900 bg-navy-900 font-bold text-white shadow-sm";
              } else if (hol) {
                cellCls =
                  hol.category === "joint"
                    ? "border-amber-300 bg-amber-50/95 font-bold text-amber-900 hover:bg-amber-100/80"
                    : "border-rose-300 bg-rose-50/95 font-bold text-rose-800 hover:bg-rose-100/80";
              } else if (dow === 0) {
                cellCls =
                  "border-slate-200/40 bg-rose-50/50 font-semibold text-rose-600";
              } else if (isWeekend) {
                cellCls =
                  "border-slate-200/40 bg-slate-100/60 text-slate-600";
              }

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDateIso(iso)}
                  title={
                    hol
                      ? pickLang(lang, hol.title_id, hol.title_en)
                      : isWeekend
                        ? isEn
                          ? "Weekend (Market Closed)"
                          : "Akhir Pekan (Bursa Tutup)"
                        : isEn
                          ? "Regular Trading Day"
                          : "Hari Bursa Normal"
                  }
                  className={`flex h-12 flex-col items-center justify-center gap-1 rounded-xl border text-xs transition sm:h-14 sm:text-sm ${cellCls} ${
                    isSelected ? "ring-2 ring-gold-400 ring-offset-1" : ""
                  }`}
                >
                  <span>{dayNum}</span>
                  {hol && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isToday
                          ? "bg-gold-300"
                          : hol.category === "joint"
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200/80 pt-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-rose-400 bg-rose-100" />
              {isEn ? "IDX National Holiday" : "Libur Nasional BEI"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-amber-400 bg-amber-100" />
              {isEn ? "Exchange Joint Leave" : "Cuti Bersama Bursa"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-navy-900" />
              {isEn ? "Today (WIB)" : "Hari Ini (WIB)"}
            </span>
          </div>
        </div>

        {/* Right: Selected Month Holidays + IDX Trading Hours */}
        <div className="space-y-6 lg:col-span-5">
          {/* Selected Month Holidays Card */}
          <div className="eko-liquid-card space-y-4 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-navy-900">
                {isEn
                  ? `Holidays — ${monthNames[selectedMonth]} ${selectedYear}`
                  : `Libur Bursa — ${monthNames[selectedMonth]} ${selectedYear}`}
              </h3>
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                {monthHolidays.length} {isEn ? "days" : "hari"}
              </span>
            </div>

            {monthHolidays.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 text-xs leading-relaxed text-slate-600">
                {isEn
                  ? `There are no scheduled IDX holidays in ${monthNames[selectedMonth]} ${selectedYear}. Regular Monday–Friday trading applies.`
                  : `Tidak ada hari libur bursa pada bulan ${monthNames[selectedMonth]} ${selectedYear}. Perdagangan berjalan normal Senin–Jumat.`}
              </div>
            ) : (
              <div className="space-y-2.5">
                {monthHolidays.map((h) => {
                  const highlighted = selectedDateIso === h.holiday_date;
                  return (
                    <div
                      key={h.id}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 transition ${
                        h.category === "joint"
                          ? "border-amber-200 bg-amber-50/70"
                          : "border-rose-200 bg-rose-50/70"
                      } ${highlighted ? "ring-2 ring-gold-400" : ""}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-navy-900">
                          {pickLang(lang, h.title_id, h.title_en)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {getDayName(h.holiday_date)}, {formatDate(h.holiday_date)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          h.category === "joint"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {h.category === "joint"
                          ? isEn
                            ? "Joint Leave"
                            : "Cuti Bersama"
                          : isEn
                            ? "National"
                            : "Nasional"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* IDX Trading Hours Card */}
          <div className="bg-eko-hero relative overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-6">
            <div className="eko-liquid-hero-sheen pointer-events-none absolute inset-0" />
            <div className="relative space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gold-300" />
                  <h3 className="font-serif text-base font-bold text-gold-200">
                    {isEn
                      ? "IDX Regular Market Trading Hours"
                      : "Jam Perdagangan BEI (Pasar Reguler)"}
                  </h3>
                </div>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                  WIB
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {tradingSessions.map((session) => (
                  <div
                    key={session.label}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5 backdrop-blur-sm"
                  >
                    <span className="text-slate-200">{session.label}</span>
                    <span
                      className={`font-mono font-bold ${
                        session.accent ? "text-gold-300" : "text-white"
                      }`}
                    >
                      {session.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Yearly Table */}
      <div className="eko-liquid-card space-y-5 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-bold text-navy-900 sm:text-2xl">
              {isEn
                ? `Complete IDX Holiday Schedule ${selectedYear}`
                : `Daftar Lengkap Hari Libur Bursa ${selectedYear}`}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {isEn
                ? `Showing ${filteredYearHolidays.length} scheduled exchange holidays in ${selectedYear}.`
                : `Menampilkan ${filteredYearHolidays.length} hari libur perdagangan di Bursa Efek Indonesia tahun ${selectedYear}.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  key: "all",
                  label: isEn ? "All" : "Semua",
                },
                {
                  key: "national",
                  label: isEn ? "National Holiday" : "Libur Nasional",
                },
                {
                  key: "joint",
                  label: isEn ? "Joint Leave" : "Cuti Bersama",
                },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setCategoryFilter(item.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  categoryFilter === item.key
                    ? "bg-navy-900 text-white shadow-sm"
                    : "border border-slate-200 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">{isEn ? "Date" : "Tanggal"}</th>
                <th className="py-3 pr-4">{isEn ? "Day" : "Hari"}</th>
                <th className="py-3 pr-4">
                  {isEn ? "Holiday Description" : "Keterangan Libur Bursa"}
                </th>
                <th className="py-3">{isEn ? "Category" : "Kategori"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {filteredYearHolidays.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-slate-500">
                    {isEn
                      ? "No exchange holiday records available for this selection."
                      : "Belum ada data hari libur bursa untuk pilihan ini."}
                  </td>
                </tr>
              ) : (
                filteredYearHolidays.map((h) => {
                  const isPast = h.holiday_date < todayIso;
                  return (
                    <tr
                      key={h.id}
                      className={`transition hover:bg-white/75 ${
                        isPast ? "opacity-75" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap py-3 pr-4 font-semibold text-navy-900">
                        {formatDate(h.holiday_date)}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-slate-600">
                        {getDayName(h.holiday_date)}
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800">
                        {pickLang(lang, h.title_id, h.title_en)}
                      </td>
                      <td className="whitespace-nowrap py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            h.category === "joint"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {h.category === "joint"
                            ? isEn
                              ? "Exchange Joint Leave"
                              : "Cuti Bersama Bursa"
                            : isEn
                              ? "IDX National Holiday"
                              : "Libur Nasional BEI"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-navy-200/70 bg-navy-50/70 p-4 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
          <p>
            {isEn
              ? "The exchange holiday schedule follows official announcements from the Indonesia Stock Exchange (IDX) and may be updated in accordance with Government decrees on national holidays/joint leave or Bank Indonesia clearing schedule adjustments."
              : "Jadwal libur bursa mengacu pada pengumuman resmi PT Bursa Efek Indonesia (BEI) dan dapat berubah sewaktu-waktu apabila terdapat penyesuaian kebijakan pemerintah terkait hari libur nasional, cuti bersama, atau jadwal kliring Bank Indonesia."}
          </p>
        </div>
      </div>
    </div>
  );
}
