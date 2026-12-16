"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, PieChart } from "lucide-react";
import type { Lang } from "@/lib/types";

export interface WppeFunctionStat {
  label: string;
  count: number;
}

interface WppeCompositionDiagramProps {
  items: WppeFunctionStat[];
  total: number;
  lang: Lang;
}

const SLICE_PALETTE = [
  { hex: "#0d2547", dotClass: "bg-[#0d2547]" },
  { hex: "#c8a24a", dotClass: "bg-[#c8a24a]" },
  { hex: "#2563eb", dotClass: "bg-[#2563eb]" },
  { hex: "#0f766e", dotClass: "bg-[#0f766e]" },
  { hex: "#7c3aed", dotClass: "bg-[#7c3aed]" },
  { hex: "#be123c", dotClass: "bg-[#be123c]" },
  { hex: "#0284c7", dotClass: "bg-[#0284c7]" },
  { hex: "#d97706", dotClass: "bg-[#d97706]" },
];

export function WppeCompositionDiagram({
  items,
  total,
  lang,
}: WppeCompositionDiagramProps) {
  const isEn = lang === "en";
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const groups = items.map((item, idx) => ({
    key: item.label.toLowerCase(),
    label: item.label,
    count: item.count,
    palette: SLICE_PALETTE[idx % SLICE_PALETTE.length],
  }));

  if (total === 0 || groups.length === 0) return null;

  const activeGroup = groups.find((g) => g.key === activeKey) ?? null;

  // SVG donut geometry (presentation attributes only — zero inline CSS styles for Strict CSP)
  const radius = 66;
  const cx = 96;
  const cy = 96;
  const circumference = 2 * Math.PI * radius;

  const segments = (() => {
    let accOffset = 0;
    return groups.map((g) => {
      const ratio = g.count / total;
      const pct = Math.round(ratio * 100);
      const segLen = ratio * circumference;
      const gap = groups.length > 1 ? 2.5 : 0;
      const dashLen = Math.max(1, segLen - gap);
      const currentOffset = accOffset;
      accOffset += segLen;
      return {
        ...g,
        pct,
        dashArray: `${dashLen} ${Math.max(0, circumference - dashLen)}`,
        dashOffset: -currentOffset,
      };
    });
  })();

  return (
    <div className="eko-liquid-card overflow-hidden rounded-3xl p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 text-gold-300 shadow-sm">
            <PieChart className="h-4 w-4" />
          </div>
          <h2 className="font-serif text-xl font-bold text-navy-900 sm:text-2xl">
            {isEn ? "Number of License Holders" : "Jumlah Pemegang Lisensi"}
          </h2>
        </div>

        <Link
          href="/karyawan-wppe"
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-navy-200 bg-white/90 px-4 py-2 text-xs font-bold text-navy-800 transition hover:border-navy-400 hover:bg-white"
        >
          <span>{isEn ? "View WPPE Directory" : "Lihat Direktori WPPE"}</span>
          <ArrowRight className="h-3.5 w-3.5 text-gold-600 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Body: Donut Chart + Proportional Function Bars (No Individual Names) */}
      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        {/* Left: SVG Donut Chart */}
        <div className="flex flex-col items-center justify-center lg:col-span-5">
          <div className="relative h-52 w-52 sm:h-56 sm:w-56">
            <svg
              viewBox="0 0 192 192"
              role="img"
              aria-label={
                isEn
                  ? "Donut chart of active WPPE personnel by function"
                  : "Diagram donat komposisi karyawan WPPE berdasarkan fungsi"
              }
              className="h-full w-full -rotate-90"
            >
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={22}
              />
              {segments.map((seg) => {
                const isSelected = activeKey === seg.key;
                const isDimmed = activeKey !== null && !isSelected;
                return (
                  <circle
                    key={seg.key}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke={seg.palette.hex}
                    strokeWidth={isSelected ? 27 : 22}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    opacity={isDimmed ? 0.3 : 1}
                    onMouseEnter={() => setActiveKey(seg.key)}
                    onMouseLeave={() => setActiveKey(null)}
                    onClick={() =>
                      setActiveKey((curr) => (curr === seg.key ? null : seg.key))
                    }
                    className="cursor-pointer transition-all duration-200"
                  />
                );
              })}
            </svg>

            {/* Center Metric Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              {activeGroup ? (
                <>
                  <span className="font-serif text-3xl font-extrabold text-navy-900">
                    {activeGroup.count}
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-gold-700">
                    {Math.round((activeGroup.count / total) * 100)}%
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-tight text-slate-600">
                    {activeGroup.label}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-serif text-3xl font-extrabold text-navy-900">
                    {total}
                  </span>
                  <span className="mt-0.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isEn ? "Active WPPE" : "Total WPPE"}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-gold-700">
                    {groups.length} {isEn ? "Functions" : "Fungsi"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Function Breakdown Bars */}
        <div className="space-y-3 lg:col-span-7">
          {segments.map((seg) => {
            const isSelected = activeKey === seg.key;
            const isDimmed = activeKey !== null && !isSelected;
            return (
              <button
                key={seg.key}
                type="button"
                onMouseEnter={() => setActiveKey(seg.key)}
                onMouseLeave={() => setActiveKey(null)}
                onClick={() =>
                  setActiveKey((curr) => (curr === seg.key ? null : seg.key))
                }
                className={`w-full rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-gold-400/80 bg-white shadow-sm ring-1 ring-gold-300/60"
                    : "border-white/80 bg-white/75 hover:border-navy-200 hover:bg-white"
                } ${isDimmed ? "opacity-55" : "opacity-100"}`}
              >
                <div className="mb-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="flex items-center gap-2.5 font-bold text-navy-900">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full ${seg.palette.dotClass}`}
                    />
                    <span>{seg.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs font-bold text-slate-700">
                    {seg.count} {isEn ? "staff" : "orang"}{" "}
                    <span className="text-slate-400">({seg.pct}%)</span>
                  </span>
                </div>

                {/* Pure SVG proportional bar — 100% CSP-safe without inline CSS style */}
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="h-2 w-full overflow-hidden rounded-full"
                >
                  <rect width="100" height="6" rx="3" fill="#e2e8f0" />
                  <rect
                    width={Math.max(4, seg.pct)}
                    height="6"
                    rx="3"
                    fill={seg.palette.hex}
                  />
                </svg>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
