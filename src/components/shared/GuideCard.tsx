import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { TravelGuide } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";

export function GuideCard({ guide }: { guide: TravelGuide }) {
  return (
    <Link
      href={`/travel-guide/${guide.slug}`}
      className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-muted)]">
        <SafeImage
          src={guide.image}
          alt={guide.title}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-[var(--foreground)] shadow-xs">
          {guide.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Clock className="h-3.5 w-3.5" />
          <span>{guide.readTime}</span>
        </div>

        <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors leading-snug">
          {guide.title}
        </h3>

        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--muted)] line-clamp-2">
          {guide.summary}
        </p>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <span>Read guide</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
