"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { pickLang } from "@/lib/i18n";
import type { DocumentItem, Lang } from "@/lib/types";

interface CorporateReportsClientProps {
  docs: DocumentItem[];
  lang: Lang;
}

export function CorporateReportsClient({
  docs,
  lang,
}: CorporateReportsClientProps) {
  const isEn = lang === "en";
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [query, setQuery] = useState("");

  const years = useMemo(() => {
    const set = new Set<number>();
    let hasNoYear = false;
    for (const d of docs) {
      if (d.year) {
        set.add(d.year);
      } else {
        hasNoYear = true;
      }
    }
    const sorted = Array.from(set)
      .sort((a, b) => b - a)
      .map(String);
    if (hasNoYear) sorted.push("other");
    return sorted;
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      if (selectedYear !== "all") {
        if (selectedYear === "other") {
          if (d.year) return false;
        } else if (String(d.year ?? "") !== selectedYear) {
          return false;
        }
      }
      if (!q) return true;
      const titleId = (d.title_id || "").toLowerCase();
      const titleEn = (d.title_en || "").toLowerCase();
      const descId = (d.description_id || "").toLowerCase();
      const descEn = (d.description_en || "").toLowerCase();
      const yr = String(d.year ?? "");
      return (
        titleId.includes(q) ||
        titleEn.includes(q) ||
        descId.includes(q) ||
        descEn.includes(q) ||
        yr.includes(q)
      );
    });
  }, [docs, selectedYear, query]);

  const showSpotlight =
    selectedYear === "all" && !query.trim() && filteredDocs.length > 1;
  const featuredDoc = showSpotlight ? filteredDocs[0] : null;
  const gridDocs = showSpotlight ? filteredDocs.slice(1) : filteredDocs;

  return (
    <div className="space-y-8">
      {/* Liquid Glass Filter & Search Bar */}
      <div className="eko-liquid-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Year Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-gold-600" />
              {isEn ? "Period:" : "Tahun:"}
            </span>
            <button
              type="button"
              onClick={() => setSelectedYear("all")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedYear === "all"
                  ? "bg-navy-900 text-white shadow-sm"
                  : "border border-slate-200/80 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
              }`}
            >
              {isEn ? "All Years" : "Semua Tahun"} ({docs.length})
            </button>
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  selectedYear === yr
                    ? "bg-navy-900 text-white shadow-sm"
                    : "border border-slate-200/80 bg-white/80 text-slate-700 hover:border-navy-300 hover:bg-white"
                }`}
              >
                {yr === "other" ? (isEn ? "General" : "Umum") : yr}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn ? "Search corporate reports..." : "Cari judul atau jenis laporan..."
              }
              aria-label={isEn ? "Search corporate reports" : "Cari laporan perusahaan"}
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

      {/* Empty State */}
      {filteredDocs.length === 0 ? (
        <div className="eko-liquid-card rounded-3xl p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
            <FileText className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-serif text-lg font-bold text-navy-900">
            {isEn ? "No matching reports found" : "Laporan tidak ditemukan"}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            {isEn
              ? "Try choosing another year filter or clearing your search keyword."
              : "Coba pilih filter tahun lain atau hapus kata kunci pencarian Anda."}
          </p>
          {(selectedYear !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setSelectedYear("all");
                setQuery("");
              }}
              className="mt-5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
            >
              {isEn ? "Reset Filters" : "Tampilkan Semua Laporan"}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Featured Latest Report Spotlight */}
          {featuredDoc && (
            <div className="bg-eko-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8">
              <div className="eko-liquid-hero-sheen pointer-events-none absolute inset-0" />
              <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4 sm:gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gold-400/35 bg-gold-500/20 text-gold-300 shadow-inner">
                    <FileSpreadsheet className="h-7 w-7" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-gold-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-200">
                        <Sparkles className="h-3 w-3" />
                        {isEn ? "Latest Publication" : "Publikasi Terbaru"}
                      </span>
                      {featuredDoc.year && (
                        <span className="rounded-md bg-white/15 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                          {featuredDoc.year}
                        </span>
                      )}
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-navy-100">
                        {featuredDoc.file_size}
                      </span>
                    </div>
                    <h2 className="font-serif text-xl font-bold leading-snug text-white sm:text-2xl">
                      {pickLang(lang, featuredDoc.title_id, featuredDoc.title_en)}
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-navy-100/90">
                      {pickLang(
                        lang,
                        featuredDoc.description_id,
                        featuredDoc.description_en
                      )}
                    </p>
                  </div>
                </div>

                <a
                  href={featuredDoc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-eko-gold-gradient eko-btn-shine inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/25"
                >
                  <Download className="h-4 w-4" />
                  {isEn ? "Download Report" : "Unduh Laporan"}
                </a>
              </div>
            </div>
          )}

          {/* Balanced 2-Column Liquid Glass Card Grid */}
          <div className="grid gap-5 md:grid-cols-2">
            {gridDocs.map((doc) => (
              <div
                key={doc.id}
                className="eko-card-lift group flex h-full flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-100 to-navy-50 text-navy-700 transition-all duration-300 group-hover:-rotate-3 group-hover:scale-105 group-hover:from-navy-800 group-hover:to-navy-600 group-hover:text-gold-300">
                      <FileSpreadsheet className="h-6 w-6" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {doc.year && (
                        <span className="rounded-lg bg-gold-100 px-2.5 py-1 font-mono text-xs font-bold text-gold-800">
                          {doc.year}
                        </span>
                      )}
                      <span className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        {doc.file_size}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-bold leading-snug text-navy-900 transition-colors group-hover:text-navy-700">
                    {pickLang(lang, doc.title_id, doc.title_en)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {pickLang(lang, doc.description_id, doc.description_en)}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200/70 pt-4">
                  <span className="text-xs font-medium text-slate-500">
                    {isEn ? "Official Company Disclosure" : "Dokumen Publikasi Resmi"}
                  </span>
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-eko-navy-btn eko-btn-shine inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5 text-gold-300" />
                    {isEn ? "Download" : "Unduh PDF"}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
