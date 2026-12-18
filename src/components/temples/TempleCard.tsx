import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Temple } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";

interface TempleCardProps {
  temple: Temple;
  compact?: boolean;
}

export function TempleCard({ temple, compact = false }: TempleCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-muted)]">
        <Link href={`/temples/${temple.slug}`} className="block h-full w-full">
          <SafeImage
            src={temple.image}
            alt={temple.name}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="absolute right-3 top-3">
          <SaveButton
            id={`temple-${temple.id}`}
            type="temple"
            title={temple.name}
            subtitle={`${temple.destination} • ${temple.category}`}
            image={temple.image}
            href={`/temples/${temple.slug}`}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">
            <MapPin className="h-3.5 w-3.5" />
            {temple.destination}
          </span>
          <span className="truncate">{temple.category}</span>
        </div>

        <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-[var(--foreground)] leading-snug">
          <Link href={`/temples/${temple.slug}`} className="hover:text-[var(--accent)] transition-colors">
            {temple.name}
          </Link>
        </h3>

        {!compact && (
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)] line-clamp-2">
            {temple.description}
          </p>
        )}

        <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
          <span className="line-clamp-1">{temple.morningTiming}</span>
        </div>

        <div className="mt-4 pt-3 flex items-center justify-between border-t border-[var(--border)]">
          <span className="text-xs text-[var(--muted)]">
            {temple.entryFee}
          </span>
          <Link
            href={`/temples/${temple.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
          >
            <span>View details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
