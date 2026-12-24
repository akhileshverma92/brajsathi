"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  MessageSquareText,
  Phone,
  Share2,
  Tag,
} from "lucide-react";
import { fetchLocalPlaceById } from "@/lib/firestore-data";
import { LocalPlace } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { LocalPlaceReviewsSection } from "@/components/local-guide/LocalPlaceReviewsSection";
import { OpenSourceTempleMap } from "@/components/shared/OpenSourceTempleMap";
import type { Temple } from "@/types";
import { cn, getGoogleMapsUrl } from "@/lib/utils";

type PlaceTab = "info" | "reviews";

function extractPhoneHref(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^+\d]/g, "");
  return digits.length >= 8 ? `tel:${digits}` : null;
}

export function LocalPlaceDetailClient() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params?.id;

  const [place, setPlace] = useState<LocalPlace | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<PlaceTab>(() =>
    searchParams.get("tab") === "reviews" ? "reviews" : "info"
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    fetchLocalPlaceById(id)
      .then((res) => {
        if (mounted) setPlace(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share && place) {
      try {
        await navigator.share({
          title: place.name,
          text: `${place.name} — ${place.category} in ${place.destination}`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (navigator.clipboard && url) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-5">
        <LoadingSkeleton className="h-60 sm:h-80 w-full rounded-[28px]" />
        <LoadingSkeleton className="h-44 w-full rounded-[24px]" />
      </div>
    );
  }

  if (!place) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Listing not found"
          description="This verified place could not be found."
          actionLabel="Back to Verified Places"
          actionHref="/braj-verified"
        />
      </div>
    );
  }

  const phoneHref = extractPhoneHref(place.contactPlaceholder);

  return (
    <div className="mx-auto max-w-4xl pb-28 md:pb-14 sm:px-6 sm:pt-6">
      {/* Hero Cover Image */}
      <div className="relative h-60 sm:h-80 w-full overflow-hidden bg-[var(--surface-muted)] sm:rounded-[28px] sm:border sm:border-[var(--border)] shadow-[var(--shadow-card)]">
        <SafeImage src={place.image} alt={place.name} />

        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111] shadow-md hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share place"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111] shadow-md hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
            >
              {copied ? (
                <Check className="h-4.5 w-4.5" />
              ) : (
                <Share2 className="h-4.5 w-4.5" />
              )}
            </button>
            <SaveButton
              id={`local-${place.id}`}
              type="local-place"
              title={place.name}
              subtitle={`${place.category} • ${place.destination}`}
              image={place.image}
              href={`/braj-verified/${place.id}`}
              className="h-10 w-10 shadow-md"
            />
          </div>
        </div>
      </div>

      {/* Clean White Content Sheet */}
      <div className="relative z-10 -mt-6 sm:mt-5 rounded-t-[28px] sm:rounded-[28px] sm:border sm:border-[var(--border)] bg-white px-4 pt-5 pb-8 sm:p-8 shadow-[var(--shadow-card)]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <BadgeCheck className="h-3.5 w-3.5" />
                <span>Verified Place</span>
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
                {place.category}
              </span>
            </div>

            <h1 className="mt-2.5 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              {place.name}
            </h1>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[var(--muted)]">
              <MapPin className="h-4 w-4 shrink-0 text-[#111111]" />
              <span>
                {place.location ? `${place.location}, ` : ""}
                {place.destination}
              </span>
            </p>
          </div>

          <a
            href={
              place.mapplsUrl ||
              (place.mapplsPin
                ? `https://www.mappls.com/${place.mapplsPin}`
                : getGoogleMapsUrl(
                    place.mapQuery || `${place.name} ${place.destination}`
                  ))
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] transition-colors self-start"
          >
            <span>Open in Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Compact Trust Note: Verified On + How */}
        <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#111111]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                {place.trustNote?.verifiedAt
                  ? `Verified ${place.trustNote.verifiedAt}`
                  : "Verification details"}
              </span>
            </span>
            <span className="text-[var(--muted)]">
              {place.trustNote?.verifiedMethod ||
                "Confirm availability, pricing & rules directly before visiting."}
            </span>
          </div>
          {(place.trustNote?.pureVegConfirmed ||
            place.trustNote?.noOnionGarlic ||
            place.trustNote?.familyRoomPolicy ||
            place.trustNote?.note) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {place.trustNote.pureVegConfirmed && (
                <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
                  Pure Veg Confirmed
                </span>
              )}
              {place.trustNote.noOnionGarlic && (
                <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
                  No Onion / Garlic
                </span>
              )}
              {place.trustNote.familyRoomPolicy && (
                <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
                  {place.trustNote.familyRoomPolicy}
                </span>
              )}
              {place.trustNote.note && (
                <span className="text-[11px] text-[var(--muted)]">
                  {place.trustNote.note}
                </span>
              )}
            </div>
          )}
        </div>

        {/* 2-Tab Switcher: Info & Contact | Reviews */}
        <div
          role="tablist"
          aria-label="Place details sections"
          className="mt-6 grid grid-cols-2 gap-2 border-b border-[var(--border)] pb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "info"}
            onClick={() => setActiveTab("info")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "info"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[var(--border)] bg-white text-[#111111] hover:bg-[var(--surface-muted)]"
            )}
          >
            <Info className="h-4 w-4 shrink-0" />
            <span>Info &amp; Contact</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reviews"}
            onClick={() => setActiveTab("reviews")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "reviews"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[var(--border)] bg-white text-[#111111] hover:bg-[var(--surface-muted)]"
            )}
          >
            <MessageSquareText className="h-4 w-4 shrink-0" />
            <span>Reviews</span>
          </button>
        </div>

        {/* Tab 1: Info & Contact */}
        {activeTab === "info" && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                About {place.name}
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#111111]/85">
                {place.description}
              </p>
            </div>

            {/* Key Details & Contact Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#111111]">
                  <Clock className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[var(--muted)]">
                    Opening Hours
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                    {place.openingHours || "Not listed"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#111111]">
                  <Tag className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[var(--muted)]">
                    Price Range
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                    {place.priceRange || "Varies"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#111111]">
                  <Phone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[var(--muted)]">
                    Contact
                  </p>
                  {phoneHref ? (
                    <a
                      href={phoneHref}
                      className="mt-0.5 inline-block text-sm font-semibold text-[#111111] underline underline-offset-2"
                    >
                      {place.contactPlaceholder}
                    </a>
                  ) : (
                    <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                      {place.contactPlaceholder || "Not available"}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#111111]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[var(--muted)]">
                    Address / Location
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                    {place.location ? `${place.location}, ` : ""}
                    {place.destination}
                  </p>
                </div>
              </div>
            </div>

            {/* Highlights */}
            {place.highlights && place.highlights.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Highlights
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {place.highlights.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start gap-2 rounded-2xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-[#111111]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Embedded Pin Map when location pin / coordinates exist */}
            {(place.mapplsPin ||
              place.mapplsUrl ||
              (typeof place.latitude === "number" &&
                typeof place.longitude === "number")) && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#111111]">
                  Location on Map
                </h3>
                <OpenSourceTempleMap
                  heightClass="h-64 sm:h-80"
                  temples={[
                    {
                      id: place.id,
                      place_id: place.place_id,
                      slug: place.id,
                      name: place.name,
                      destination: place.destination,
                      description: place.description,
                      history: place.description,
                      image: place.image,
                      morningTiming: place.openingHours || "Open daily",
                      eveningTiming: "",
                      bestVisitingTime: "",
                      entryFee: place.priceRange || "",
                      category: place.category,
                      attractionCategory: "Spiritual Attractions",
                      verificationStatus: place.verificationStatus,
                      lastUpdated: null,
                      timingsBreakdown: [],
                      aartiInfo: [],
                      templeRules: [],
                      visitorTips: [],
                      nearbyPlaces: [],
                      distancesFromNearby: [],
                      mapQuery:
                        place.mapQuery ||
                        `${place.name} ${place.location} ${place.destination}`,
                      mapplsPin: place.mapplsPin ?? null,
                      mapplsUrl: place.mapplsUrl ?? null,
                      latitude: place.latitude ?? null,
                      longitude: place.longitude ?? null,
                    } as Temple,
                  ]}
                />
              </div>
            )}

            {/* Quick CTA to Reviews Tab */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-[#111111]">
                  Been to {place.name}?
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Help fellow pilgrims by reading or posting real visitor reviews.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] cursor-pointer"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>View &amp; Write Reviews</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Real User Reviews */}
        {activeTab === "reviews" && (
          <div className="mt-6">
            <LocalPlaceReviewsSection
              placeId={place.id}
              placeName={place.name}
            />
          </div>
        )}
      </div>
    </div>
  );
}
