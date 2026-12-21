"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Car,
  Check,
  Clock,
  Edit3,
  ExternalLink,
  Moon,
  Plus,
  Sun,
  Ticket,
  Trash2,
  Utensils,
  Waves,
} from "lucide-react";
import { ItineraryDay, ItineraryStop, TempleTiming } from "@/types";
import { MandirIcon } from "@/components/shared/MandirIcon";
import { cn, getGoogleMapsUrl } from "@/lib/utils";

interface ItineraryDayCardProps {
  day: ItineraryDay;
  isEditing: boolean;
  onRemoveStop: (dayNum: number, stopId: string) => void;
  onAddStop: (dayNum: number, stop: ItineraryStop) => void;
  onUpdateDayTitle: (dayNum: number, title: string) => void;
}

/**
 * Formats a single 24h or 12h time token (e.g. "07:45", "17:00", "05:30 PM")
 * into consistent 12-hour AM/PM format (e.g. "7:45 AM", "5:00 PM").
 */
function formatSingleTime(raw: string, contextHint?: "morning" | "evening"): string {
  const token = raw.trim();
  if (!token) return token;

  // Already includes AM/PM
  const ampmMatch = token.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (ampmMatch) {
    const h = Number(ampmMatch[1]);
    const m = ampmMatch[2];
    const period = ampmMatch[3].toUpperCase();
    return `${h}:${m} ${period}`;
  }

  const hmMatch = token.match(/^(\d{1,2}):(\d{2})$/);
  if (!hmMatch) return token;

  const h24 = Number(hmMatch[1]);
  const m = hmMatch[2];
  if (Number.isNaN(h24) || h24 > 23) return token;

  if (h24 >= 12) {
    const h12 = h24 === 12 ? 12 : h24 - 12;
    return `${h12}:${m} PM`;
  }

  if (h24 === 0) {
    return `12:${m} AM`;
  }

  // If the DB stored "05:30-09:00" under Evening without PM, infer PM cleanly
  if (contextHint === "evening" && h24 >= 1 && h24 <= 11) {
    return `${h24}:${m} PM`;
  }

  return `${h24}:${m} AM`;
}

function formatTimeRange(
  rawRange: string,
  contextHint?: "morning" | "evening"
): string {
  const cleaned = rawRange.trim();
  const parts = cleaned.split(/\s*[–—-]\s*/);
  if (parts.length !== 2) return cleaned;

  const start = parts[0].trim();
  const end = parts[1].trim();

  // Infer morning/evening hint for start/end if neither has AM/PM
  const startHasPeriod = /(am|pm)/i.test(start);
  const endHasPeriod = /(am|pm)/i.test(end);

  if (!startHasPeriod && !endHasPeriod && contextHint === "evening") {
    return `${formatSingleTime(start, "evening")} – ${formatSingleTime(end, "evening")}`;
  }

  return `${formatSingleTime(start)} – ${formatSingleTime(end)}`;
}

function parseTempleHours(darshanTimings?: string): {
  morning?: string;
  evening?: string;
  raw?: string;
} {
  if (!darshanTimings) return {};
  const parts = darshanTimings
    .split("|")
    .map((p) => p.trim())
    .filter(Boolean);

  let morning: string | undefined;
  let evening: string | undefined;

  for (const part of parts) {
    const morningMatch = part.match(/^Morning:\s*(.+)$/i);
    if (morningMatch) {
      morning = formatTimeRange(morningMatch[1], "morning");
      continue;
    }
    const eveningMatch = part.match(/^Evening:\s*(.+)$/i);
    if (eveningMatch) {
      evening = formatTimeRange(eveningMatch[1], "evening");
    }
  }

  if (!morning && !evening) {
    return { raw: darshanTimings };
  }
  return { morning, evening };
}

function getStopTypeMeta(type: ItineraryStop["type"]) {
  switch (type) {
    case "Temple":
      return {
        label: "Temple",
        icon: MandirIcon,
        dotClass: "bg-[#111111] text-white",
        badgeClass: "bg-[#f2f2f0] text-[#111111]",
      };
    case "Ghat":
      return {
        label: "Ghat",
        icon: Waves,
        dotClass: "bg-white text-[#111111] border border-[#111111]/20",
        badgeClass: "bg-[#f2f2f0] text-[#111111]",
      };
    case "Food":
      return {
        label: "Food",
        icon: Utensils,
        dotClass: "bg-white text-[#111111] border border-[#111111]/20",
        badgeClass: "bg-[#f2f2f0] text-[#111111]",
      };
    case "Rest":
      return {
        label: "Rest Break",
        icon: BedDouble,
        dotClass: "bg-[#f2f2f0] text-[#111111] border border-[#e6e6e3]",
        badgeClass: "bg-[#f2f2f0] text-[#6e6e6a]",
      };
    case "Travel":
    default:
      return {
        label: "Travel",
        icon: Car,
        dotClass: "bg-white text-[#111111] border border-[#111111]/20",
        badgeClass: "bg-[#f2f2f0] text-[#111111]",
      };
  }
}

function OfficialHoursBox({
  darshanTimings,
  seasonalTimings,
}: {
  darshanTimings?: string;
  seasonalTimings?: TempleTiming[];
}) {
  const [seasonIdx, setSeasonIdx] = useState(0);

  const seasons = seasonalTimings?.filter((s) => s.morning || s.evening) || [];
  if (seasons.length > 0) {
    const safeIdx = seasonIdx < seasons.length ? seasonIdx : 0;
    const active = seasons[safeIdx];
    const formattedMorning = active.morning
      ? formatTimeRange(active.morning, "morning")
      : undefined;
    const formattedEvening = active.evening
      ? formatTimeRange(active.evening, "evening")
      : undefined;

    return (
      <div className="rounded-xl border border-[var(--border)] bg-[#f7f7f6] p-2.5 sm:px-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Official Temple Hours
          </p>
          {seasons.length > 1 ? (
            <div
              role="tablist"
              aria-label="Season timings"
              className="inline-flex items-center rounded-full border border-[var(--border)] bg-white p-0.5"
            >
              {seasons.map((s, idx) => (
                <button
                  key={`${s.season}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIdx}
                  onClick={() => setSeasonIdx(idx)}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all cursor-pointer whitespace-nowrap",
                    idx === safeIdx
                      ? "bg-[#111111] text-white"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  {s.season}
                </button>
              ))}
            </div>
          ) : (
            <span className="rounded-full border border-[var(--border)] bg-white px-2 py-0.5 text-[10px] font-semibold text-[var(--foreground)]">
              {active.season}
            </span>
          )}
        </div>
        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-3">
          {formattedMorning && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
              <Sun className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
              <span className="text-[var(--muted)]">Morning:</span>
              <span className="font-semibold">{formattedMorning}</span>
            </div>
          )}
          {formattedEvening && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
              <Moon className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
              <span className="text-[var(--muted)]">Evening:</span>
              <span className="font-semibold">{formattedEvening}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const hours = parseTempleHours(darshanTimings);
  if (!hours.morning && !hours.evening && !hours.raw) return null;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[#f7f7f6] p-2.5 sm:px-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
        Official Temple Hours
      </p>
      {hours.morning || hours.evening ? (
        <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-3">
          {hours.morning && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
              <Sun className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
              <span className="text-[var(--muted)]">Morning:</span>
              <span className="font-semibold">{hours.morning}</span>
            </div>
          )}
          {hours.evening && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
              <Moon className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
              <span className="text-[var(--muted)]">Evening:</span>
              <span className="font-semibold">{hours.evening}</span>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-1 text-xs font-medium text-[var(--foreground)]">
          {hours.raw}
        </p>
      )}
    </div>
  );
}

export function ItineraryDayCard({
  day,
  isEditing,
  onRemoveStop,
  onAddStop,
  onUpdateDayTitle,
}: ItineraryDayCardProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(day.title);
  const [addingStop, setAddingStop] = useState(false);
  const [newStopTitle, setNewStopTitle] = useState("");
  const [newStopTime, setNewStopTime] = useState("3:00 PM");

  const handleSaveTitle = () => {
    if (titleDraft.trim()) {
      onUpdateDayTitle(day.day, titleDraft.trim());
    }
    setEditingTitle(false);
  };

  const handleCreateStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStopTitle.trim()) return;
    onAddStop(day.day, {
      id: `custom-stop-${Date.now()}`,
      timeSlot: newStopTime.trim() || "Flexible",
      title: newStopTitle.trim(),
      type: "Temple",
      destination: day.focusDestination,
      duration: "1 hr",
      notes: "Added by you",
      mapQuery: `${newStopTitle.trim()} ${day.focusDestination}`,
    });
    setNewStopTitle("");
    setAddingStop(false);
  };

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-4 sm:p-6 shadow-xs">
      {/* Day Header */}
      <div className="flex flex-col justify-between gap-2.5 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-[var(--primary)] px-3 py-0.5 text-xs font-semibold text-white">
              Day {day.day}
            </span>
            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--accent)]">
              {day.focusDestination}
            </span>
          </div>

          {editingTitle ? (
            <div className="mt-2 flex items-center gap-2">
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="w-full sm:w-auto flex-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-base font-semibold text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
              />
              <button
                type="button"
                onClick={handleSaveTitle}
                className="rounded-full bg-[var(--primary)] p-2 text-white cursor-pointer"
                aria-label="Save day title"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
                {day.title}
              </h3>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(day.title);
                    setEditingTitle(true);
                  }}
                  aria-label="Edit day title"
                  className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer no-print"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-1 text-xs font-medium text-[var(--muted)]">
          <Car className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{day.estimatedTravelDuration}</span>
        </div>
      </div>

      {/* Clear Legend for Visit Time vs Official Temple Hours */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
          <span>
            <strong className="font-semibold text-[var(--foreground)]">Visit Time</strong> = When you go in this plan
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
          <span>
            <strong className="font-semibold text-[var(--foreground)]">Official Temple Hours</strong> = Open timings from DB
          </span>
        </span>
      </div>

      {/* Chronological Timeline Stops */}
      <div className="mt-5">
        {day.stops.map((stop, idx) => {
          const isLast = idx === day.stops.length - 1;
          const typeMeta = getStopTypeMeta(stop.type);
          const TypeIcon = typeMeta.icon;
          const formattedVisitSlot = formatTimeRange(stop.timeSlot);

          return (
            <div key={stop.id} className="relative flex gap-3 sm:gap-4">
              {/* Timeline Rail + Node */}
              <div className="flex flex-col items-center shrink-0">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full shadow-xs ring-4 ring-white",
                    typeMeta.dotClass
                  )}
                >
                  <TypeIcon className="h-3.5 w-3.5" />
                </span>
                {!isLast && (
                  <span className="my-1 w-0.5 flex-1 bg-[var(--border)] rounded-full" />
                )}
              </div>

              {/* Stop Content Card */}
              <div
                className={cn(
                  "min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 p-3.5 sm:p-4 transition-colors",
                  !isLast ? "mb-4" : "mb-0"
                )}
              >
                {/* Row 1: YOUR PLANNED VISIT TIME (Dark Primary Pill) + Type */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-2.5 py-1 text-[11px] font-semibold text-white">
                      <Clock className="h-3 w-3 shrink-0 opacity-85" />
                      <span className="uppercase tracking-wider text-[10px] opacity-75">
                        Visit
                      </span>
                      <span>{formattedVisitSlot}</span>
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                      {stop.duration}
                    </span>
                  </div>

                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      typeMeta.badgeClass
                    )}
                  >
                    {typeMeta.label}
                  </span>
                </div>

                {/* Row 2: Title + Entry Fee */}
                <div className="mt-2.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base sm:text-[17px] font-bold text-[var(--foreground)] leading-snug">
                        {stop.title}
                      </h4>
                      {stop.entryFee && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[var(--foreground)]">
                          <Ticket className="h-3 w-3 shrink-0 text-[var(--muted)]" />
                          <span>{stop.entryFee}</span>
                        </span>
                      )}
                    </div>

                    {/* Clearly Separated Official Temple Hours Box with Summer/Winter Tabs */}
                    <OfficialHoursBox
                      darshanTimings={stop.darshanTimings}
                      seasonalTimings={stop.seasonalTimings}
                    />

                    {/* Helpful Notes / Tips */}
                    {stop.notes && (
                      <p className="text-xs leading-relaxed text-[var(--muted)]">
                        {stop.notes}
                      </p>
                    )}
                  </div>

                  {/* Desktop Actions */}
                  <div className="hidden sm:flex shrink-0 flex-col gap-2 no-print">
                    <div className="flex items-center gap-2">
                      {stop.templeSlug && (
                        <Link
                          href={`/temples/${stop.templeSlug}`}
                          className="inline-flex h-9 items-center justify-center rounded-full bg-[var(--primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors whitespace-nowrap"
                        >
                          Temple Info
                        </Link>
                      )}
                      {stop.mapQuery && (
                        <a
                          href={getGoogleMapsUrl(stop.mapQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-white px-3.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap"
                        >
                          <span>Maps</span>
                          <ExternalLink className="h-3 w-3 text-[var(--accent)]" />
                        </a>
                      )}
                    </div>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => onRemoveStop(day.day, stop.id)}
                        aria-label={`Remove ${stop.title}`}
                        className="inline-flex h-8 items-center justify-center gap-1 rounded-full border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Mobile Full-Width Thumb-Friendly Actions */}
                {(stop.templeSlug || stop.mapQuery || isEditing) && (
                  <div className="mt-3 flex flex-wrap gap-2 sm:hidden no-print">
                    {stop.templeSlug && (
                      <Link
                        href={`/temples/${stop.templeSlug}`}
                        className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-[var(--primary)] px-3.5 text-xs font-semibold text-white active:scale-[0.98] transition-all whitespace-nowrap"
                      >
                        Temple Info
                      </Link>
                    )}
                    {stop.mapQuery && (
                      <a
                        href={getGoogleMapsUrl(stop.mapQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-white px-3.5 text-xs font-medium text-[var(--foreground)] active:scale-[0.98] transition-all whitespace-nowrap",
                          stop.templeSlug ? "flex-1" : "w-full"
                        )}
                      >
                        <span>Open Maps</span>
                        <ExternalLink className="h-3 w-3 text-[var(--accent)]" />
                      </a>
                    )}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => onRemoveStop(day.day, stop.id)}
                        aria-label={`Remove ${stop.title}`}
                        className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-full border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove Stop</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Stop */}
      {isEditing && (
        <div className="mt-4 no-print">
          {addingStop ? (
            <form
              onSubmit={handleCreateStop}
              className="flex flex-col gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row"
            >
              <input
                type="text"
                value={newStopTime}
                onChange={(e) => setNewStopTime(e.target.value)}
                placeholder="Time (e.g. 3:30 PM)"
                className="w-full sm:w-32 rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs focus:outline-none"
              />
              <input
                type="text"
                value={newStopTitle}
                onChange={(e) => setNewStopTitle(e.target.value)}
                placeholder="Place or temple name..."
                className="flex-1 rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 sm:flex-none rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingStop(false)}
                  className="flex-1 sm:flex-none rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingStop(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-dashed border-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add stop to Day {day.day}
            </button>
          )}
        </div>
      )}

      {/* Food Suggestion */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-3.5 text-xs text-[var(--foreground)]">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#111111]">
          <Utensils className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="font-semibold text-[#111111]">Sattvic Food Suggestion</p>
          <p className="mt-0.5 leading-relaxed text-[var(--muted)]">
            {day.foodSuggestion}
          </p>
        </div>
      </div>
    </div>
  );
}
