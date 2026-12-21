"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquareText,
  Phone,
  Star,
} from "lucide-react";
import { fetchLocalPlaceReviews } from "@/lib/firestore-data";
import { LocalPlace, LocalPlaceReview } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { getGoogleMapsUrl } from "@/lib/utils";

interface ReviewSummary {
  count: number;
  avgRating: string | null;
  latestText: string | null;
  latestAuthor: string | null;
}

const reviewSummaryCache = new Map<string, Promise<ReviewSummary>>();

function loadReviewSummary(placeId: string): Promise<ReviewSummary> {
  const existing = reviewSummaryCache.get(placeId);
  if (existing) return existing;

  const promise = fetchLocalPlaceReviews(placeId)
    .then((list: LocalPlaceReview[]) => {
      const rated = list.filter((r) => typeof r.rating === "number");
      const avgRating =
        rated.length > 0
          ? (
              rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / rated.length
            ).toFixed(1)
          : null;
      return {
        count: list.length,
        avgRating,
        latestText: list[0]?.text ?? null,
        latestAuthor: list[0]?.authorName ?? null,
      };
    })
    .catch(() => ({
      count: 0,
      avgRating: null,
      latestText: null,
      latestAuthor: null,
    }));

  reviewSummaryCache.set(placeId, promise);
  return promise;
}

function formatPriceLabel(raw?: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "Varies";
  // Prefix numeric ranges like "100-200" or "700 - 1000" with ₹
  if (/^\d[\d,]*\s*[-–]\s*\d[\d,]*$/.test(trimmed)) {
    return `₹${trimmed.replace(/\s*[-–]\s*/, "–")}`;
  }
  return trimmed;
}

function extractPhoneHref(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^+\d]/g, "");
  return digits.length >= 8 ? `tel:${digits}` : null;
}

export function LocalPlaceCard({ place }: { place: LocalPlace }) {
  const detailHref = `/braj-verified/${encodeURIComponent(place.id)}`;
  const reviewsHref = `${detailHref}?tab=reviews`;
  const [summary, setSummary] = useState<ReviewSummary | null>(null);

  useEffect(() => {
    let mounted = true;
    loadReviewSummary(place.id).then((data) => {
      if (mounted) setSummary(data);
    });
    return () => {
      mounted = false;
    };
  }, [place.id]);

  const phoneHref = extractPhoneHref(place.contactPlaceholder);
  const priceLabel = formatPriceLabel(place.priceRange);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[26px] border border-[var(--border)] bg-white p-2 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)]">
      {/* Inset Rounded Media Frame */}
      <Link
        href={detailHref}
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[var(--surface-muted)]"
      >
        <SafeImage
          src={place.image}
          alt={place.name}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <div className="absolute left-2.5 top-2.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#111111]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
            <BadgeCheck className="h-3.5 w-3.5" />
            <span>Verified</span>
          </span>
        </div>

        <div
          className="absolute right-2.5 top-2.5"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <SaveButton
            id={`local-${place.id}`}
            type="local-place"
            title={place.name}
            subtitle={`${place.category} • ${place.destination}`}
            image={place.image}
            href={detailHref}
          />
        </div>
      </Link>

      {/* Clean Editorial Body */}
      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-2">
        {/* Title + Live Rating Pill */}
        <div className="flex items-start justify-between gap-2">
          <Link href={detailHref} className="min-w-0 flex-1">
            <h3 className="truncate text-[17px] font-bold tracking-tight text-[#111111] group-hover:underline">
              {place.name}
            </h3>
          </Link>

          <Link
            href={reviewsHref}
            title="View reviews"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111] hover:bg-[var(--surface-muted)] transition-colors"
          >
            <Star
              className={
                summary?.avgRating
                  ? "h-3 w-3 fill-[#111111] text-[#111111]"
                  : "h-3 w-3 text-[var(--muted)]"
              }
            />
            {summary && summary.count > 0 ? (
              <span>
                {summary.avgRating || "New"}
                <span className="ml-0.5 font-normal text-[var(--muted)]">
                  ({summary.count})
                </span>
              </span>
            ) : (
              <span className="font-medium text-[var(--muted)]">New</span>
            )}
          </Link>
        </div>

        {/* Location & Category Single Line */}
        <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)] truncate">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
          <span className="font-medium text-[#111111]">{place.destination}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{place.category}</span>
        </p>

        {/* Short Address or Description */}
        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--muted)] line-clamp-2">
          {place.description || place.location}
        </p>

        {/* Compact Key Meta Strip (Price | Hours) */}
        <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-2 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs">
          <span className="font-bold text-[#111111] whitespace-nowrap">
            {priceLabel}
          </span>
          <span className="flex min-w-0 items-center justify-end gap-1 text-[var(--muted)]">
            <Clock className="h-3 w-3 shrink-0" />
            <span className="truncate">{place.openingHours || "Open daily"}</span>
          </span>
        </div>

        {/* Optional Latest Real Review Quote */}
        {summary && summary.count > 0 && summary.latestText && (
          <Link
            href={reviewsHref}
            className="mt-2.5 flex items-start gap-2 rounded-2xl border border-[var(--border)] bg-white px-3 py-2 text-xs hover:bg-[#f7f7f6] transition-colors"
          >
            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111111]" />
            <p className="line-clamp-1 text-[#111111]/85">
              &ldquo;{summary.latestText}&rdquo;
            </p>
          </Link>
        )}

        {/* Action Row: Primary Solid Black CTA + Compact Icon Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <Link
            href={detailHref}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] active:scale-[0.98] transition-all"
          >
            View Details
          </Link>

          {phoneHref && (
            <a
              href={phoneHref}
              aria-label={`Call ${place.name}`}
              title={`Call ${place.contactPlaceholder}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[var(--surface-muted)] active:scale-95 transition-all"
            >
              <Phone className="h-4 w-4" />
            </a>
          )}

          <a
            href={getGoogleMapsUrl(place.mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${place.name} in Google Maps`}
            title="Open in Maps"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[var(--surface-muted)] active:scale-95 transition-all"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
