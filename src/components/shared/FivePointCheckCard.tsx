"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Footprints,
  ParkingSquare,
  Store,
  TramFront,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TempleTiming } from "@/types";

export interface FivePointCheckProps {
  title?: string;
  timings: string;
  morningTiming?: string;
  eveningTiming?: string;
  seasonalTimings?: TempleTiming[];
  lastVerifiedAt?: string | null;
  crowdLevel: string;
  lastMileAccess: string;
  nearestVerifiedLabel: string;
  nearestVerifiedSubLabel?: string;
  nearestVerifiedHref?: string;
  keyRules: string;
}

function parseCrowdSeverity(text: string): {
  label: string;
  bars: number;
  tags: string[];
} {
  const lower = text.toLowerCase();
  const isVeryHigh = lower.includes("very high") || lower.includes("extreme");
  const isHigh = isVeryHigh || lower.includes("high") || lower.includes("heavy");
  const isModerate = lower.includes("moderate") || lower.includes("medium");
  const label = isVeryHigh
    ? "Very High"
    : isHigh
      ? "High"
      : isModerate
        ? "Moderate"
        : "Normal";
  const bars = isVeryHigh ? 4 : isHigh ? 3 : isModerate ? 2 : 1;

  const candidateTags = [
    { key: "weekend", label: "Weekends" },
    { key: "ekadashi", label: "Ekadashi" },
    { key: "purnima", label: "Purnima" },
    { key: "amavasya", label: "Amavasya" },
    { key: "festival", label: "Festivals" },
    { key: "holiday", label: "Holidays" },
    { key: "janmashtami", label: "Janmashtami" },
    { key: "holi", label: "Holi" },
    { key: "ram navami", label: "Ram Navami" },
    { key: "diwali", label: "Diwali" },
    { key: "bahulashtami", label: "Bahulashtami" },
  ];
  const matched = candidateTags
    .filter((t) => lower.includes(t.key))
    .map((t) => t.label);
  const tags =
    matched.length > 0 ? matched.slice(0, 5) : ["Weekends", "Festivals"];

  return { label, bars, tags };
}

function extractOpeningLabel(morning?: string, fallback?: string): string | null {
  const source = (morning || fallback || "").trim();
  const match = source.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
  return match ? `Opens ${match[1]}` : null;
}

function getDefaultSeasonIndex(seasons: TempleTiming[]): number {
  if (seasons.length <= 1) return 0;
  // Nov (10), Dec (11), Jan (0), Feb (1) => prefer Winter by default
  const month = new Date().getMonth();
  const isWinterNow = month === 10 || month === 11 || month === 0 || month === 1;
  const preferred = isWinterNow ? "winter" : "summer";
  const foundIdx = seasons.findIndex((s) =>
    s.season.toLowerCase().includes(preferred)
  );
  return foundIdx >= 0 ? foundIdx : 0;
}

function formatShortSeasonLabel(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("winter")) return "Winter";
  if (lower.includes("summer")) return "Summer";
  return raw.replace(/\s*schedule\s*/i, "").trim() || raw;
}

/**
 * Monochrome iOS-native bento Quick Check card ("Know before you go").
 * Includes single source of truth for Winter/Summer Darshan Timings
 * (auto-selecting the current season by default).
 */
export function FivePointCheckCard({
  title = "Quick Check",
  timings,
  morningTiming,
  eveningTiming,
  seasonalTimings,
  lastVerifiedAt,
  crowdLevel,
  lastMileAccess,
  nearestVerifiedLabel,
  nearestVerifiedSubLabel,
  nearestVerifiedHref = "/braj-verified",
  keyRules,
}: FivePointCheckProps) {
  const seasons = useMemo(() => seasonalTimings || [], [seasonalTimings]);
  const [seasonIndex, setSeasonIndex] = useState<number>(() =>
    getDefaultSeasonIndex(seasons)
  );
  const safeIdx = seasonIndex < seasons.length ? seasonIndex : 0;
  const activeSeason = seasons[safeIdx];

  const split = timings.split("·").map((s) => s.trim());
  const morning = activeSeason?.morning || morningTiming || split[0] || timings;
  const evening = activeSeason?.evening || eveningTiming || split[1] || "";
  const openingPill = extractOpeningLabel(morning, timings);
  const crowd = parseCrowdSeverity(crowdLevel);

  return (
    <section aria-label={title} className="space-y-2.5 sm:space-y-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#111111]">
            {title}
          </h2>
          <span className="hidden sm:inline-flex rounded-full bg-[#f2f2f0] px-2.5 py-0.5 text-[11px] font-medium text-[#666666]">
            Know before you go
          </span>
        </div>

        {lastVerifiedAt && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            <span>Checked {lastVerifiedAt}</span>
          </span>
        )}
      </div>

      {/* Row 1: Monochrome Dark Timings Card (with Winter/Summer toggle) + Crowd Level */}
      <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
        {/* Dark Darshan Timings Hero */}
        <div className="rounded-[24px] bg-[#111111] p-4 text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
              <Clock className="h-3.5 w-3.5 text-white/80" />
              <span>Darshan Timings</span>
            </span>

            <div className="flex items-center gap-1.5">
              {seasons.length > 1 ? (
                <div
                  role="tablist"
                  aria-label="Select season timings"
                  className="inline-flex items-center rounded-full bg-white/12 p-0.5"
                >
                  {seasons.map((slot, idx) => {
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={`${slot.season}-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSeasonIndex(idx)}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all cursor-pointer ios-press",
                          active
                            ? "bg-white text-[#111111] shadow-xs"
                            : "text-white/75 hover:text-white"
                        )}
                      >
                        {formatShortSeasonLabel(slot.season)}
                      </button>
                    );
                  })}
                </div>
              ) : (
                openingPill && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{openingPill}</span>
                  </span>
                )
              )}
            </div>
          </div>

          <div
            className={
              evening
                ? "mt-3.5 grid grid-cols-2 divide-x divide-white/15 gap-3"
                : "mt-3.5"
            }
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-white/55">Morning</p>
              <p className="mt-0.5 text-sm sm:text-[15px] font-bold leading-snug text-white">
                {morning}
              </p>
            </div>
            {evening && (
              <div className="min-w-0 pl-3">
                <p className="text-[11px] font-medium text-white/55">Evening</p>
                <p className="mt-0.5 text-sm sm:text-[15px] font-bold leading-snug text-white">
                  {evening}
                </p>
              </div>
            )}
          </div>

          {seasons.length > 1 && openingPill && (
            <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-2.5 text-[11px] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>
                {formatShortSeasonLabel(activeSeason.season)} schedule · {openingPill}
              </span>
            </div>
          )}
        </div>

        {/* Clean Monochrome Crowd Level Card */}
        <div className="rounded-[24px] border border-[#e6e6e3] bg-[#f7f7f6] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
              <Users className="h-3.5 w-3.5 text-[#111111]" />
              <span>Crowd Level</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e0e0dc] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
              <span>{crowd.label}</span>
              <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={
                      bar <= crowd.bars
                        ? "w-[3px] rounded-xs bg-[#111111]"
                        : "w-[3px] rounded-xs bg-[#d4d4d0]"
                    }
                    style={{ height: `${bar * 3 + 2}px` }}
                  />
                ))}
              </span>
            </span>
          </div>

          <p className="mt-3 text-[11px] font-medium text-[#666666]">
            Peak rush:
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {crowd.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#e6e6e3] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Last-Mile Access Route Flow + Minimal Stay & Food Card */}
      <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-12">
        <div className="md:col-span-7 rounded-[24px] border border-[#e6e6e3] bg-white p-4">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
            <Footprints className="h-3.5 w-3.5 text-[#111111]" />
            <span>Last-Mile Access</span>
          </span>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#111111]">
            <span className="inline-flex items-center gap-1">
              <ParkingSquare className="h-3.5 w-3.5 text-[#111111]" />
              <span>Parking</span>
            </span>
            <span className="text-[#a0a09b]" aria-hidden="true">→</span>
            <span className="inline-flex items-center gap-1">
              <Footprints className="h-3.5 w-3.5 text-[#111111]" />
              <span>Walk</span>
            </span>
            <span className="text-[#a0a09b]" aria-hidden="true">→</span>
            <span className="inline-flex items-center gap-1">
              <TramFront className="h-3.5 w-3.5 text-[#111111]" />
              <span>Local Transport</span>
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#666666] line-clamp-2">
            {lastMileAccess}
          </p>
        </div>

        <Link
          href={nearestVerifiedHref}
          className="group md:col-span-5 flex items-center justify-between gap-3 rounded-[24px] border border-[#e6e6e3] bg-[#f7f7f6] p-4 transition-colors hover:bg-[#efefe9] ios-press"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
              <Store className="h-3.5 w-3.5 text-[#111111]" />
              <span>Stay &amp; Food</span>
            </span>
            <p className="mt-2 text-sm font-bold leading-snug text-[#111111] line-clamp-1">
              {nearestVerifiedLabel}
            </p>
            {nearestVerifiedSubLabel && (
              <p className="mt-0.5 text-xs text-[#666666] truncate">
                {nearestVerifiedSubLabel}
              </p>
            )}
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white transition-transform group-hover:translate-x-0.5">
            <ChevronRight className="h-4 w-4" />
          </span>
        </Link>
      </div>

      {/* Row 3: Monochrome Key Rule Strip */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#e6e6e3] border-l-4 border-l-[#111111] bg-white px-3.5 py-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
        <p className="text-xs leading-relaxed text-[#333333]">
          <span className="font-bold text-[#111111]">Key rule: </span>
          {keyRules}
        </p>
      </div>
    </section>
  );
}
