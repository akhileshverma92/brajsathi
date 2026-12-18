import { Clock, Info } from "lucide-react";
import { TempleTiming } from "@/types";

interface TimingCardProps {
  timings: TempleTiming[];
}

export function TimingCard({ timings }: TimingCardProps) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[var(--primary)]" />
          <h3 className="text-base font-semibold text-[var(--foreground)]">
            Darshan Timings (Illustrative Sample)
          </h3>
        </div>
      </div>

      <div className="space-y-3">
        {timings.map((slot, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border)] bg-white p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              {slot.season}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm">
              <div>
                <span className="text-[var(--muted)]">Morning: </span>
                <span className="font-medium text-[var(--foreground)]">{slot.morning}</span>
              </div>
              <div>
                <span className="text-[var(--muted)]">Evening: </span>
                <span className="font-medium text-[var(--foreground)]">{slot.evening}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">{slot.note}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          These schedules are illustrative sample data for planning. Temple opening hours change
          with seasons and festivals—always confirm locally on the day of your visit.
        </span>
      </p>
    </div>
  );
}
