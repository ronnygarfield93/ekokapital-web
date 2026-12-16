"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Search, X } from "lucide-react";
import { pickLang } from "@/lib/i18n";
import type { Lang, WppeStaffItem } from "@/lib/types";

interface WppeCardsClientProps {
  staff: WppeStaffItem[];
  lang: Lang;
}

function DefaultCorporateAvatar() {
  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="ekoAvatarBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d2547" />
          <stop offset="100%" stopColor="#1b4278" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#ekoAvatarBg)" />
      <circle cx="48" cy="36" r="16" fill="#e2e8f0" />
      <path
        d="M20 92 C22 69 33 60 48 60 C63 60 74 69 76 92 Z"
        fill="#cbd5e1"
      />
      <path d="M40 60 L48 76 L56 60 Z" fill="#ffffff" />
      <path d="M46 64 L48 80 L50 64 Z" fill="#c8a24a" />
    </svg>
  );
}

export function WppeCardsClient({ staff, lang }: WppeCardsClientProps) {
  const isEn = lang === "en";
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [query, setQuery] = useState("");

  const positions = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of staff) {
      const label = pickLang(lang, s.position_id, s.position_en).trim();
      if (label && !map.has(label.toLowerCase())) {
        map.set(label.toLowerCase(), label);
      }
    }
    return Array.from(map.entries());
  }, [staff, lang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return staff.filter((s) => {
      const posLabel = pickLang(lang, s.position_id, s.position_en).trim();
      if (
        selectedPosition !== "all" &&
        posLabel.toLowerCase() !== selectedPosition
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        posLabel.toLowerCase().includes(q) ||
        (s.license_number || "").toLowerCase().includes(q) ||
        (s.license_type || "").toLowerCase().includes(q)
      );
    });
  }, [staff, lang, selectedPosition, query]);

  return (
    <div className="space-y-8">
      {/* Top Liquid Glass Filter & Search Bar */}
      <div className="eko-liquid-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-navy-900">
              <BadgeCheck className="h-4 w-4 text-gold-600" />
              <span>
                {isEn
                  ? `${staff.length} Active Professionals:`
                  : `${staff.length} Profesional Aktif:`}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setSelectedPosition("all")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedPosition === "all"
                  ? "bg-navy-900 text-white shadow-sm"
                  : "border border-slate-200/80 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
              }`}
            >
              {isEn ? "All" : "Semua"} ({staff.length})
            </button>

            {positions.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPosition(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedPosition === key
                    ? "bg-navy-900 text-white shadow-sm"
                    : "border border-slate-200/80 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn ? "Search name or role..." : "Cari nama atau jabatan..."
              }
              aria-label={isEn ? "Search WPPE staff" : "Cari karyawan WPPE"}
              className="w-full rounded-xl border border-slate-200/90 bg-white/90 py-2 pl-10 pr-9 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-500 focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={isEn ? "Clear search" : "Hapus pencarian"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Executive Profile Cards Grid (Option 1 — 3 Columns) */}
      {filtered.length === 0 ? (
        <div className="eko-liquid-card rounded-3xl p-12 text-center">
          <p className="font-serif text-lg font-bold text-navy-900">
            {isEn ? "No matching professionals found" : "Data tidak ditemukan"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {isEn
              ? "Try selecting another division filter or clearing your search."
              : "Coba pilih filter jabatan lain atau hapus kata kunci pencarian."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => {
            const positionLabel = pickLang(
              lang,
              person.position_id,
              person.position_en
            );
            const hasLicenseNumber = Boolean(
              person.license_number &&
                person.license_number.trim() &&
                person.license_number.trim() !== "-"
            );

            return (
              <div
                key={person.id}
                className="eko-card-lift group flex h-full flex-col justify-between overflow-hidden rounded-3xl"
              >
                <div>
                  {/* Top Navy-Gold Header Strip */}
                  <div className="bg-eko-hero relative h-16 overflow-hidden px-5 pt-3">
                    <div className="eko-liquid-hero-sheen pointer-events-none absolute inset-0" />
                    <div className="relative flex items-center justify-end">
                      <span className="rounded-full border border-gold-400/40 bg-gold-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-200">
                        {person.license_type || "WPPE"}
                      </span>
                    </div>
                  </div>

                  {/* Overlapping Profile Picture or Default Avatar */}
                  <div className="relative z-10 -mt-10 px-5 pb-5">
                    <div className="flex items-end justify-between gap-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-navy-900 shadow-md ring-4 ring-white transition-transform duration-300 group-hover:scale-105">
                        {person.photo_url ? (
                          <img
                            src={person.photo_url}
                            alt={person.name}
                            className="h-full w-full object-cover object-top"
                            loading="lazy"
                          />
                        ) : (
                          <DefaultCorporateAvatar />
                        )}
                      </div>

                      <span className="rounded-xl border border-navy-100 bg-navy-50/90 px-2.5 py-1 text-xs font-semibold text-navy-800">
                        {positionLabel}
                      </span>
                    </div>

                    <h2 className="mt-4 font-serif text-lg font-bold leading-snug text-navy-900">
                      {person.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      PT Ekokapital Sekuritas
                    </p>
                  </div>
                </div>

                {/* License Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 bg-white/60 px-5 py-3 text-xs">
                  <span className="shrink-0 font-medium text-slate-500">
                    {isEn ? "OJK License" : "No. Izin OJK"}
                  </span>
                  <span
                    className={`truncate font-mono font-semibold ${
                      hasLicenseNumber ? "text-navy-900" : "text-slate-400"
                    }`}
                    title={hasLicenseNumber ? person.license_number : "-"}
                  >
                    {hasLicenseNumber ? person.license_number : "-"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
