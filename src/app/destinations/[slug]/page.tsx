"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  Train,
} from "lucide-react";
import { MandirIcon } from "@/components/shared/MandirIcon";
import {
  fetchDestinationBySlug,
  fetchLocalPlaces,
  fetchTemples,
} from "@/lib/firestore-data";
import { DEFAULT_PLACE_ID, matchesPlaceId } from "@/lib/places";
import { Destination, LocalPlace, Temple } from "@/types";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { TempleCard } from "@/components/temples/TempleCard";
import { LocalPlaceCard } from "@/components/local-guide/LocalPlaceCard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { FivePointCheckCard } from "@/components/shared/FivePointCheckCard";
import { LastMileFareCard } from "@/components/shared/LastMileFareCard";
import { cn, getGoogleMapsUrl } from "@/lib/utils";

type DestTab = "info" | "temples";

function cleanHighlightText(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]+/, "")
    .replace(/["'`,]+$/, "")
    .trim();
}

function DestinationDetailContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug;

  const [dest, setDest] = useState<Destination | null>(null);
  const [destTemples, setDestTemples] = useState<Temple[]>([]);
  const [destLocalPlaces, setDestLocalPlaces] = useState<LocalPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DestTab>("info");

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    Promise.all([
      fetchDestinationBySlug(slug),
      fetchTemples(),
      fetchLocalPlaces(),
    ])
      .then(([d, allTemples, allLocal]) => {
        if (!mounted) return;
        setDest(d);
        if (d) {
          const destPlaceId = d.place_id || DEFAULT_PLACE_ID;
          setDestTemples(
            allTemples.filter(
              (t) =>
                matchesPlaceId(t.place_id, destPlaceId) &&
                t.destination === d.name
            )
          );
          setDestLocalPlaces(
            allLocal.filter(
              (l) =>
                matchesPlaceId(l.place_id, destPlaceId) &&
                l.destination === d.name
            )
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <LoadingSkeleton className="h-72 w-full rounded-3xl" />
        <LoadingSkeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  if (!dest) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Destination not found"
          description="This destination could not be found in Firestore."
          actionLabel="Explore Braj"
          actionHref="/explore"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl pb-28 md:pb-14 sm:px-6 lg:px-8 sm:pt-6">
      <div className="hidden sm:block">
        <Breadcrumbs
          items={[
            { label: "Explore", href: "/explore" },
            { label: dest.name },
          ]}
        />
      </div>

      {/* Unobstructed Hero Cover Image */}
      <div className="relative h-60 sm:h-80 lg:h-[380px] w-full overflow-hidden sm:rounded-3xl sm:border sm:border-[var(--border)] bg-[var(--surface)] shadow-xs">
        <SafeImage src={dest.image} alt={dest.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/20" />

        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[var(--foreground)] shadow-md backdrop-blur-sm hover:bg-white active:scale-95 transition-all cursor-pointer sm:hidden"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="hidden sm:block" />

          <div className="flex items-center gap-2">
            <SaveButton
              id={`dest-${dest.id}`}
              type="destination"
              title={dest.name}
              subtitle={`${dest.attractionCount} attractions • ${dest.distanceFromMathura}`}
              image={dest.image}
              href={`/destinations/${dest.slug}`}
              variant="pill"
            />
            <a
              href={getGoogleMapsUrl(dest.mapQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] shadow-md backdrop-blur-sm hover:bg-white transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Maps</span>
              <ExternalLink className="h-3 w-3 text-[var(--muted)]" />
            </a>
          </div>
        </div>
      </div>

      {/* Content Card Below Image */}
      <div className="relative z-10 -mt-6 sm:mt-5 overflow-hidden rounded-t-[28px] sm:rounded-3xl sm:border sm:border-[var(--border)] bg-[var(--background)] sm:bg-white sm:shadow-xs">
        {/* Clean Destination Header */}
        <div className="px-4 pt-5 pb-4 sm:px-8 sm:pt-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <MapPin className="h-3.5 w-3.5" />
            <span>Braj Bhoomi • {dest.distanceFromMathura} from Mathura</span>
          </span>
          <h1 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {dest.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">
            {dest.tagline}
          </p>
        </div>

        {/* 2-Tab Switcher: Destination Info | Temples */}
        <div
          role="tablist"
          aria-label="Destination sections"
          className="grid grid-cols-2 gap-2 border-b border-[var(--border)] bg-[var(--surface)]/50 px-4 py-3.5 sm:gap-2.5 sm:px-8 sm:py-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "info"}
            onClick={() => setActiveTab("info")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs",
              activeTab === "info"
                ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            )}
          >
            <Compass
              className={cn(
                "h-4 w-4 shrink-0",
                activeTab === "info" ? "text-[var(--accent)]" : "text-[var(--muted)]"
              )}
            />
            <span>Destination Info</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "temples"}
            onClick={() => setActiveTab("temples")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs",
              activeTab === "temples"
                ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            )}
          >
            <MandirIcon
              className={cn(
                "h-4 w-4 shrink-0",
                activeTab === "temples" ? "text-[var(--accent)]" : "text-[var(--muted)]"
              )}
            />
            <span>Temples ({destTemples.length})</span>
          </button>
        </div>

        {/* Tab 1: Destination Info */}
        {activeTab === "info" && (
          <div className="space-y-6 p-4 sm:p-8">
            <FivePointCheckCard
              title={`${dest.name} — 5-Point Check`}
              timings={`Best season: ${dest.bestTimeToVisit || "October to March"}`}
              crowdLevel="Higher on weekends, Ekadashi & major festivals"
              lastMileAccess={
                dest.lastMileAccess?.noCarZone ||
                dest.lastMileAccess?.stationExitGate ||
                (dest.nearestRailStation
                  ? `Nearest rail: ${dest.nearestRailStation}`
                  : "Auto / e-rickshaw & walking routes")
              }
              nearestVerifiedLabel={
                destLocalPlaces.length > 0
                  ? `${destLocalPlaces.length} verified stays, food & essentials`
                  : `Browse verified places in ${dest.name}`
              }
              nearestVerifiedHref="/braj-verified"
              keyRules="Modest attire, footwear removal at shrines & confirm timings before visiting."
            />

            <LastMileFareCard
              placeName={dest.name}
              lastMile={dest.lastMileAccess}
              nearestStation={dest.nearestRailStation}
              mapQuery={dest.mapQuery}
            />

            <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
                  About {dest.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground)]/85 sm:text-base">
                  {dest.history || dest.description}
                </p>
              </div>

              {dest.highlights?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Key Highlights
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {dest.highlights.map((item, idx) => {
                      const label = cleanHighlightText(item);
                      if (!label) return null;
                      return (
                        <li
                          key={`${label}-${idx}`}
                          className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm text-[var(--foreground)]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                          <span>{label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 h-fit">
              <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">
                Quick Travel Facts
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="font-medium text-[var(--foreground)]">Best Time to Visit</p>
                    <p className="text-[var(--muted)]">{dest.bestTimeToVisit}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Train className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="font-medium text-[var(--foreground)]">Nearest Rail Hub</p>
                    <p className="text-[var(--muted)]">{dest.nearestRailStation}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="font-medium text-[var(--foreground)]">Distance from Mathura</p>
                    <p className="text-[var(--muted)]">{dest.distanceFromMathura}</p>
                  </div>
                </div>
              </div>
              <Link
                href="/plan-yatra"
                className="mt-2 flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              >
                Add {dest.name} to Yatra Plan
              </Link>
            </div>
          </div>
          </div>
        )}

        {/* Tab 2: Temples & Shrines */}
        {activeTab === "temples" && (
          <div className="p-4 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
                Temples &amp; Shrines in {dest.name}
              </h2>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                {destTemples.length} {destTemples.length === 1 ? "temple" : "temples"}
              </span>
            </div>
            {destTemples.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destTemples.map((temple) => (
                  <TempleCard key={temple.id} temple={temple} />
                ))}
              </div>
            ) : (
              <EmptyState
                title={`No temples listed for ${dest.name} yet`}
                description="Temples added for this destination will appear here."
                actionLabel="Browse All Temples"
                actionHref="/temples"
              />
            )}
          </div>
        )}
      </div>

      {activeTab === "info" && destLocalPlaces.length > 0 && (
        <section className="mt-8 px-4 sm:mt-10 sm:px-0">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
            Local Food, Stays &amp; Essentials in {dest.name}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destLocalPlaces.map((place) => (
              <LocalPlaceCard key={place.id} place={place} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function DestinationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <LoadingSkeleton className="h-72 w-full rounded-3xl" />
        </div>
      }
    >
      <DestinationDetailContent />
    </Suspense>
  );
}
