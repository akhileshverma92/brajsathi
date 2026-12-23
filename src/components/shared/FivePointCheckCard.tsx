import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Footprints,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";

export interface FivePointCheckProps {
  title?: string;
  timings: string;
  lastVerifiedAt?: string | null;
  crowdLevel: string;
  lastMileAccess: string;
  nearestVerifiedLabel: string;
  nearestVerifiedHref?: string;
  keyRules: string;
}

/**
 * Standard above-the-fold TeerthWise 5-Point Check Card shown on every
 * temple and destination page before the long description.
 */
export function FivePointCheckCard({
  title = "TeerthWise 5-Point Check",
  timings,
  lastVerifiedAt,
  crowdLevel,
  lastMileAccess,
  nearestVerifiedLabel,
  nearestVerifiedHref = "/braj-verified",
  keyRules,
}: FivePointCheckProps) {
  const rows = [
    {
      icon: Clock,
      label: "Timings",
      value: timings,
      meta: lastVerifiedAt ? `Checked ${lastVerifiedAt}` : undefined,
    },
    {
      icon: Users,
      label: "Crowd Level",
      value: crowdLevel,
    },
    {
      icon: Footprints,
      label: "Last-Mile Access",
      value: lastMileAccess,
    },
    {
      icon: Store,
      label: "Verified Stay / Food",
      value: nearestVerifiedLabel,
      href: nearestVerifiedHref,
    },
    {
      icon: ShieldCheck,
      label: "Key Rules & Prep",
      value: keyRules,
    },
  ];

  return (
    <section
      aria-label={title}
      className="rounded-3xl border border-[var(--border)] bg-white p-4 sm:p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <h2 className="text-sm sm:text-base font-semibold tracking-tight text-[#111111]">
            {title}
          </h2>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Quick Check
        </span>
      </div>

      <dl className="divide-y divide-[var(--border)]">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[#fafaf9] text-[#111111]">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    {row.label}
                  </dt>
                  {row.meta && (
                    <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] font-medium text-[#111111]">
                      {row.meta}
                    </span>
                  )}
                </div>
                <dd className="mt-0.5 text-xs sm:text-sm font-medium leading-snug text-[#111111]">
                  {row.href ? (
                    <Link
                      href={row.href}
                      className="underline decoration-[#111111]/30 underline-offset-2 hover:decoration-[#111111]"
                    >
                      {row.value}
                    </Link>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
