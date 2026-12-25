import Link from "next/link";
import {
  ArrowUpRight,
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
 * Compact bento-style TeerthWise 5-Point Check Card so visitors can scan
 * timings, crowd, access, verified places, and key rule in the first view.
 */
export function FivePointCheckCard({
  title = "Quick Check",
  timings,
  lastVerifiedAt,
  crowdLevel,
  lastMileAccess,
  nearestVerifiedLabel,
  nearestVerifiedHref = "/braj-verified",
  keyRules,
}: FivePointCheckProps) {
  return (
    <section
      aria-label={title}
      className="rounded-[24px] border border-[#e7e7e4] bg-white p-3.5 sm:p-5 shadow-[0_6px_20px_rgba(15,15,15,0.04)]"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-white">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-sm font-bold tracking-tight text-[#111111]">
            {title}
          </h2>
        </div>
        {lastVerifiedAt && (
          <span className="rounded-full bg-[#f2f2f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#555555]">
            Checked {lastVerifiedAt}
          </span>
        )}
      </div>

      {/* Compact 2x2 Bento Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
        <div className="rounded-2xl bg-[#f7f7f6] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
            <Clock className="h-3.5 w-3.5 text-[#111111]" />
            <span>Timings</span>
          </div>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold leading-snug text-[#111111] line-clamp-2">
            {timings}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f7f7f6] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
            <Users className="h-3.5 w-3.5 text-[#111111]" />
            <span>Crowd</span>
          </div>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold leading-snug text-[#111111] line-clamp-2">
            {crowdLevel}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f7f7f6] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
            <Footprints className="h-3.5 w-3.5 text-[#111111]" />
            <span>Last-Mile</span>
          </div>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold leading-snug text-[#111111] line-clamp-2">
            {lastMileAccess}
          </p>
        </div>

        <Link
          href={nearestVerifiedHref}
          className="group flex flex-col justify-between rounded-2xl bg-[#f7f7f6] px-3.5 py-2.5 transition-colors hover:bg-[#efefe9] active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
            <span className="inline-flex items-center gap-1.5">
              <Store className="h-3.5 w-3.5 text-[#111111]" />
              <span>Stay &amp; Food</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#555555] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold leading-snug text-[#111111] line-clamp-2">
            {nearestVerifiedLabel}
          </p>
        </Link>
      </div>

      {/* Slim 5th Point Strip: Key Rule */}
      <div className="mt-2 sm:mt-2.5 flex items-start gap-2 rounded-2xl border border-[#ecece9] bg-white px-3.5 py-2.5">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111111]" />
        <p className="text-xs leading-snug text-[#333333] line-clamp-2">
          <span className="font-bold text-[#111111]">Key rule: </span>
          {keyRules}
        </p>
      </div>
    </section>
  );
}
