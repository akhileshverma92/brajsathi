import Link from "next/link";
import { BadgeCheck, Clock, Compass, MapPin, Ticket } from "lucide-react";
import { Temple } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { WhatsAppShareButton } from "@/components/shared/WhatsAppShareButton";
import { buildTempleWhatsAppText } from "@/lib/whatsapp-share";

interface TempleCardProps {
  temple: Temple;
  compact?: boolean;
}

export function TempleCard({ temple, compact = false }: TempleCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-[26px] border border-[var(--border)] bg-white p-2.5 shadow-[0_10px_28px_rgba(15,15,15,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,15,15,0.09)]">
      {/* Framed Rounded Photo */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-[var(--surface-muted)]">
        <Link href={`/temples/${temple.slug}`} className="block h-full w-full">
          <SafeImage
            src={temple.image}
            alt={temple.name}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top-Left Floating Pill */}
        <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)] shadow-sm backdrop-blur-xs">
          <MapPin className="h-3 w-3 text-[var(--accent)]" />
          <span>{temple.destination}</span>
        </span>

        {/* Top-Right Save */}
        <div className="absolute right-2.5 top-2.5">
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

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-2 pt-3.5 pb-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--foreground)] leading-snug line-clamp-1">
            <Link
              href={`/temples/${temple.slug}`}
              className="hover:text-[var(--accent)] transition-colors"
            >
              {temple.name}
            </Link>
          </h3>
          {temple.verificationStatus === "verified" && (
            <BadgeCheck
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600"
              aria-label="Verified"
            />
          )}
        </div>

        {!compact && (
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] line-clamp-2">
            {temple.description}
          </p>
        )}

        {/* 3-Column Divided Metadata Strip */}
        <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--border)] border-y border-[var(--border)]/70 py-2 text-[11px]">
          <div className="flex items-center gap-1 pr-2 min-w-0">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="truncate font-medium text-[var(--foreground)]">
              {temple.morningTiming}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1 px-2 min-w-0">
            <Ticket className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="truncate font-medium text-[var(--foreground)]">
              {temple.entryFee}
            </span>
          </div>
          <div className="flex items-center justify-end gap-1 pl-2 min-w-0">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="truncate font-medium text-[var(--foreground)]">
              {temple.category}
            </span>
          </div>
        </div>

        {/* Full-Width Dark Pill CTA + 1-Tap WhatsApp Share */}
        <div className="mt-3 flex items-center gap-2">
          <Link
            href={`/temples/${temple.slug}`}
            className="flex min-h-[40px] flex-1 items-center justify-center rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            View Details
          </Link>
          <WhatsAppShareButton
            compact
            label={`Share ${temple.name} on WhatsApp`}
            text={buildTempleWhatsAppText(temple)}
            className="h-10 w-10"
          />
        </div>
      </div>
    </div>
  );
}
