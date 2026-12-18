"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterGroup {
  id: string;
  label: string;
  options: string[];
  selected: string;
  onChange: (value: string) => void;
}

interface FilterSidebarProps {
  groups: FilterGroup[];
  onReset: () => void;
  className?: string;
}

export function FilterSidebar({ groups, onReset, className }: FilterSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount = groups.filter((g) => g.selected !== "All").length;

  return (
    <aside
      className={cn(
        "rounded-[24px] border border-[var(--border)] bg-white p-4 sm:p-5 shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex flex-1 items-center justify-between text-left lg:pointer-events-none cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]">
            <SlidersHorizontal className="h-4 w-4 text-[var(--primary)] lg:hidden" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[var(--muted)] transition-transform lg:hidden",
              mobileOpen && "rotate-180"
            )}
          />
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className={cn("mt-4 space-y-5", mobileOpen ? "block" : "hidden lg:block")}>
        {groups.map((group) => (
          <div key={group.id}>
            <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
              {group.label}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const active = group.selected === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => group.onChange(opt)}
                    className={cn(
                      "min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
