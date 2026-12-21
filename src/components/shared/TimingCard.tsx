"use client";

import { useState } from "react";
import { Clock, Moon, Sun } from "lucide-react";
import { TempleTiming } from "@/types";
import { cn } from "@/lib/utils";

interface TimingCardProps {
  timings: TempleTiming[];
}

export function TimingCard({ timings }: TimingCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!timings || timings.length === 0) return null;

  const safeIndex = activeIndex < timings.length ? activeIndex : 0;
  const activeSlot = timings[safeIndex];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Clock className="h-4.5 w-4.5 text-[var(--accent)]" />
          <h3 className="text-sm sm:text-base font-semibold text-[var(--foreground)]">
            Darshan Timings
          </h3>
        </div>

        {timings.length > 1 && (
          <div
            role="tablist"
            aria-label="Seasonal darshan timings"
            className="inline-flex items-center rounded-full bg-[var(--surface-muted)] p-1"
          >
            {timings.map((slot, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`${slot.season}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
                    active
                      ? "bg-[var(--primary)] text-white shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  {slot.season}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-3.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <Sun className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--muted)]">Morning</p>
            <p className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">
              {activeSlot.morning}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[#f7f7f6] p-3.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111]">
            <Moon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--muted)]">Evening</p>
            <p className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">
              {activeSlot.evening}
            </p>
          </div>
        </div>
      </div>

      {activeSlot.note && (
        <p className="mt-2.5 text-xs text-[var(--muted)]">{activeSlot.note}</p>
      )}
    </div>
  );
}
