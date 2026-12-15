"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { pickLang } from "@/lib/i18n";
import { isIdxMarketOpen } from "@/lib/idx-market-hours";
import type { ExchangeHolidayItem, Lang } from "@/lib/types";

interface HomeExchangeHolidayWidgetProps {
  holidays: ExchangeHolidayItem[];
  allHolidayDates: string[];
  todayIso: string;
  serverNowMs: number;
  initialMarketOpen: boolean;
  lang: Lang;
}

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

function toUtcMs(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y || 2026, (m || 1) - 1, d || 1);
}

function formatShortDate(iso: string, isEn: boolean): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  return isEn ? `${months[(m || 1) - 1]} ${d}, ${y}` : `${d} ${months[(m || 1) - 1]} ${y}`;
}

function getDayLabel(iso: string, isEn: boolean): string {
  const dow = new Date(toUtcMs(iso)).getUTCDay();
  return isEn ? DAYS_EN[dow] : DAYS_ID[dow];
}

function getCountdownBadge(targetIso: string, todayIso: string, isEn: boolean): string {
  const diffDays = Math.round((toUtcMs(targetIso) - toUtcMs(todayIso)) / 86_400_000);
  if (diffDays <= 0) return isEn ? "Today" : "Hari Ini";
  if (diffDays === 1) return isEn ? "Tomorrow" : "Besok";
  return isEn ? `In ${diffDays}d` : `H-${diffDays}`;
}

export function HomeExchangeHolidayWidget({
  holidays,
  allHolidayDates,
  todayIso,
  serverNowMs,
  initialMarketOpen,
  lang,
}: HomeExchangeHolidayWidgetProps) {
  const isEn = lang === "en";
  const [marketOpen, setMarketOpen] = useState<boolean>(initialMarketOpen);
  const clockOffsetRef = useRef<number | null>(null);

  useEffect(() => {
    if (clockOffsetRef.current === null) {
      clockOffsetRef.current = serverNowMs - Date.now();
    }
    const updateStatus = () => {
      const syncedNow = new Date(Date.now() + (clockOffsetRef.current ?? 0));
      setMarketOpen(isIdxMarketOpen(allHolidayDates, syncedNow));
    };
    updateStatus();
    const timer = setInterval(updateStatus, 30_000);
    return () => clearInterval(timer);
  }, [allHolidayDates, serverNowMs]);

  return (
    <div className="eko-liquid-card rounded-3xl p-6 sm:p-7">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        {/* Left: Status & CTA */}
        <div className="space-y-3 lg:col-span-4 lg:border-r lg:border-slate-200/80 lg:pr-6">
          <div
            title={
              marketOpen
                ? isEn
                  ? "IDX Regular Market is currently open (WIB)"
                  : "Pasar Reguler BEI sedang buka (Jam Perdagangan WIB)"
                : isEn
                  ? "IDX Regular Market is currently closed or on holiday"
                  : "Pasar Reguler BEI sedang tutup atau libur bursa"
            }
            className={`inline-flex items-center rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${
              marketOpen
                ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                : "border-rose-300 bg-rose-100 text-rose-900"
            }`}
          >
            {isEn ? "INDONESIA STOCK EXCHANGE" : "BURSA EFEK INDONESIA"}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 text-gold-300 shadow-sm">
              <CalendarDays className="h-4 w-4" />
            </div>
            <h3 className="font-serif text-xl font-bold text-navy-900">
              {isEn ? "IDX Holiday Schedule" : "Jadwal & Libur Bursa BEI"}
            </h3>
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            {isEn
              ? "Check upcoming Indonesia Stock Exchange holidays and joint leave dates to plan your equity trades and T+2 cash settlements."
              : "Pantau hari libur resmi BEI dan cuti bersama untuk merencanakan transaksi saham serta penarikan dana (T+2) Anda."}
          </p>

          <Link
            href="/layanan/kalender-bursa"
            className="bg-eko-navy-btn eko-btn-shine group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
          >
            <span>{isEn ? "View Full Calendar" : "Lihat Kalender Lengkap"}</span>
            <ArrowRight className="h-3.5 w-3.5 text-gold-300 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Right: Upcoming 3 Holidays */}
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
              {isEn ? "Upcoming IDX Holidays" : "Libur Bursa Terdekat"}
            </p>
            <span className="text-xs font-medium text-slate-500">
              {isEn ? "WIB (Jakarta Time)" : "Waktu Indonesia Barat (WIB)"}
            </span>
          </div>

          {holidays.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-5 text-sm text-slate-600">
              {isEn
                ? "No upcoming exchange holidays recorded yet. View the full calendar for complete annual reference."
                : "Belum ada jadwal libur bursa mendatang yang tercatat. Buka kalender lengkap untuk melihat jadwal tahunan."}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {holidays.map((h) => {
                const isJoint = h.category === "joint";
                return (
                  <Link
                    key={h.id}
                    href="/layanan/kalender-bursa"
                    className="group flex flex-col justify-between rounded-2xl border border-white/90 bg-white/80 p-4 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300/80 hover:bg-white hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-rose-700">
                          {formatShortDate(h.holiday_date, isEn)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isJoint
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {getCountdownBadge(h.holiday_date, todayIso, isEn)}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-navy-900 group-hover:text-navy-700">
                        {pickLang(lang, h.title_id, h.title_en)}
                      </p>
                    </div>
                    <p className="mt-2.5 text-[11px] font-medium text-slate-500">
                      {getDayLabel(h.holiday_date, isEn)} •{" "}
                      {isJoint
                        ? isEn
                          ? "Joint Leave"
                          : "Cuti Bersama"
                        : isEn
                          ? "National Holiday"
                          : "Libur Nasional"}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
