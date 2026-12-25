"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  Phone,
  Route,
  ShieldAlert,
  Sparkles,
  Store,
} from "lucide-react";
import {
  fetchDestinations,
  fetchLocalPlaces,
  fetchTemples,
  fetchTravelGuides,
} from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { Destination, LocalPlace, Temple, TravelGuide } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { SafeImage } from "@/components/shared/SafeImage";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { TempleCard } from "@/components/temples/TempleCard";
import { LocalPlaceCard } from "@/components/local-guide/LocalPlaceCard";
import { GuideCard } from "@/components/shared/GuideCard";
import { CardGridSkeleton, LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { CityEssentialsDrawer } from "@/components/shared/CityEssentialsDrawer";

const whyFeatures = [
  {
    icon: Clock,
    title: "Seasonal Darshan Timings",
    description:
      "Check morning, afternoon break, and evening aarti windows before you step out.",
  },
  {
    icon: Store,
    title: "Verified Stays & Food",
    description:
      "Trusted hotels, dharamshalas, pure veg dining, and parking with real visitor reviews.",
  },
  {
    icon: Compass,
    title: "Clear Routes & Distances",
    description:
      "See how temples, ghats, and nearby areas connect so you save time on every trip.",
  },
  {
    icon: Route,
    title: "Practical Ground Tips",
    description:
      "Temple rules, crowd notes, locker info, and local transport guidance in one place.",
  },
  {
    icon: Sparkles,
    title: "Plan Every Visit Smoothly",
    description:
      "Save favorite temples and places—handy whether it's your first visit or a return yatra.",
  },
];

export default function HomePage() {
  const { activePlaceId, activePlace, hasSelectedPlace, selectionChecked, placesLoading } =
    usePlace();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [localPlaces, setLocalPlaces] = useState<LocalPlace[]>([]);
  const [guides, setGuides] = useState<TravelGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [essentialsOpen, setEssentialsOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchDestinations(),
      fetchTemples(),
      fetchLocalPlaces(),
      fetchTravelGuides(),
    ])
      .then(([d, t, l, g]) => {
        if (!mounted) return;
        setDestinations(d);
        setTemples(t);
        setLocalPlaces(l);
        setGuides(g);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const cityDestinations = useMemo(
    () => destinations.filter((d) => matchesPlaceId(d.place_id, activePlaceId)),
    [destinations, activePlaceId]
  );
  const cityTemples = useMemo(
    () => temples.filter((t) => matchesPlaceId(t.place_id, activePlaceId)),
    [temples, activePlaceId]
  );
  const cityGuides = useMemo(
    () => guides.filter((g) => matchesPlaceId(g.place_id, activePlaceId)),
    [guides, activePlaceId]
  );
  const cityVerifiedPlaces = useMemo(
    () => localPlaces.filter((l) => matchesPlaceId(l.place_id, activePlaceId)),
    [localPlaces, activePlaceId]
  );

  const popularTemples = cityTemples.filter((t) => t.isPopular).slice(0, 8);
  const displayTemples = popularTemples.length > 0 ? popularTemples : cityTemples.slice(0, 8);
  const displayVerifiedPlaces = cityVerifiedPlaces.slice(0, 6);
  const featuredGuides = cityGuides.slice(0, 4);

  const isHydrating = !selectionChecked || placesLoading || loading;

  if (isHydrating) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading homepage"
        className="mx-auto max-w-7xl px-4 pt-3 pb-24 sm:px-6 sm:pt-5 lg:px-8 space-y-6"
      >
        {/* Hero Card Skeleton */}
        <div className="overflow-hidden rounded-[28px] border border-[#e7e7e4] bg-white shadow-xs">
          <LoadingSkeleton className="h-[220px] sm:h-[320px] md:h-[370px] w-full rounded-none" />
          <div className="px-4 py-6 sm:px-10 sm:py-8 flex flex-col items-center space-y-3">
            <LoadingSkeleton className="h-7 sm:h-10 w-3/4 max-w-lg rounded-full" />
            <LoadingSkeleton className="h-4 w-2/3 max-w-md rounded-full" />
            <LoadingSkeleton className="h-11 w-full max-w-xl rounded-full mt-2" />
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <LoadingSkeleton className="h-9 w-24 rounded-full" />
              <LoadingSkeleton className="h-9 w-28 rounded-full" />
              <LoadingSkeleton className="h-9 w-28 rounded-full" />
              <LoadingSkeleton className="h-9 w-20 rounded-full" />
            </div>
          </div>
        </div>

        {/* Helpline Bar Skeleton */}
        <LoadingSkeleton className="h-16 w-full rounded-2xl" />

        {/* Story / Area Strip Skeleton */}
        <div className="flex gap-3 overflow-hidden sm:justify-center">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
              <LoadingSkeleton className="h-20 w-20 rounded-2xl" />
              <LoadingSkeleton className="h-3 w-14 rounded-full" />
            </div>
          ))}
        </div>

        {/* Cards Grid Skeleton */}
        <div className="space-y-3">
          <LoadingSkeleton className="h-6 w-44 rounded-full" />
          <CardGridSkeleton count={3} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <HeroSection />

      {/* City-specific content only renders AFTER user picks a city */}
      {hasSelectedPlace && (
        <>
          {/* 1-Tap City Essentials, Helplines & Scam-Alert Bar */}
          <section className="mx-auto max-w-7xl px-5 pt-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setEssentialsOpen(true)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-left shadow-xs hover:bg-[#fafaf9] active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
                  <ShieldAlert className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-semibold text-[#111111]">
                    {activePlace.name} Helplines &amp; Alerts
                  </p>
                  <p className="truncate text-[11px] text-[var(--muted)]">
                    Police, lost &amp; found, free water, tout warnings &amp; official links
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f2f2f0] px-3 py-1.5 text-[11px] font-semibold text-[#111111]">
                <Phone className="h-3 w-3" />
                <span>Open</span>
              </span>
            </button>
          </section>

          <CityEssentialsDrawer
            open={essentialsOpen}
            onClose={() => setEssentialsOpen(false)}
          />

          {/* Story-Style City Areas Quick Strip */}
          {cityDestinations.length > 0 && (
            <section className="mx-auto max-w-7xl px-5 pt-7 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar sm:justify-center">
                {cityDestinations.map((dest) => (
                  <Link
                    key={dest.id}
                    href={`/destinations/${dest.slug}`}
                    className="group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center"
                  >
                    <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-[var(--border)] bg-[var(--surface-muted)] p-0.5 shadow-xs transition-all group-hover:border-[var(--accent)] group-hover:-translate-y-0.5">
                      <div className="h-full w-full overflow-hidden rounded-[13px]">
                        <SafeImage
                          src={dest.image}
                          alt={dest.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    </div>
                    <span className="truncate w-full text-xs font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)]">
                      {dest.name}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Destinations & Popular Temples (if city has no destinations, show temples first) */}
          {(() => {
            const destinationsSection = (
              <section
                key="destinations"
                className="mx-auto max-w-7xl px-5 py-10 sm:py-14 sm:px-6 lg:px-8"
              >
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                      Explore Destinations
                    </h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Sacred places across {activePlace.name}.
                    </p>
                  </div>
                  <Link
                    href="/explore"
                    className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-medium text-[var(--accent)] hover:opacity-80"
                  >
                    <span>See all</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-6 sm:mt-8">
                  {loading ? (
                    <CardGridSkeleton count={3} />
                  ) : cityDestinations.length === 0 ? (
                    <EmptyState
                      title={`No destinations in ${activePlace.name} yet`}
                      description="Destinations added for this city from the Admin panel will appear here."
                    />
                  ) : (
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                      {cityDestinations.map((dest) => (
                        <div
                          key={dest.id}
                          className="w-[82vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                        >
                          <DestinationCard destination={dest} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );

            const templesSection = (
              <section
                key="temples"
                className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8"
              >
                <div>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                        Popular Temples
                      </h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Darshan timings, rules, and visitor tips.
                      </p>
                    </div>
                    <Link
                      href="/temples"
                      className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-medium text-[var(--accent)] hover:opacity-80"
                    >
                      <span>All ({cityTemples.length})</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="mt-6 sm:mt-8">
                    {loading ? (
                      <CardGridSkeleton count={4} />
                    ) : displayTemples.length === 0 ? (
                      <EmptyState
                        title={`No temples in ${activePlace.name} yet`}
                        description="Temples added for this city from the Admin panel will appear here."
                      />
                    ) : (
                      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                        {displayTemples.map((temple) => (
                          <div
                            key={temple.id}
                            className="w-[78vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                          >
                            <TempleCard temple={temple} compact />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );

            if (!loading && cityDestinations.length === 0 && cityTemples.length > 0) {
              return templesSection;
            }
            return (
              <>
                {destinationsSection}
                {templesSection}
              </>
            );
          })()}

          {/* Respective City Verified Places (after Temples section) */}
          {(loading || displayVerifiedPlaces.length > 0) && (
            <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                    {activePlace.name} Verified Places
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Trusted hotels, dharamshalas, pure veg dining &amp; parking.
                  </p>
                </div>
                <Link
                  href="/braj-verified"
                  className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-medium text-[#111111] hover:opacity-75"
                >
                  <span>See all ({cityVerifiedPlaces.length})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-6 sm:mt-8">
                {loading ? (
                  <CardGridSkeleton count={3} />
                ) : (
                  <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                    {displayVerifiedPlaces.map((place) => (
                      <div
                        key={place.id}
                        className="w-[82vw] max-w-[330px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                      >
                        <LocalPlaceCard place={place} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {/* Why TeerthWise */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-[var(--border)] bg-white p-5 sm:p-8 shadow-[var(--shadow-card)]">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Know before you go
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Useful essentials for both first-time pilgrims and regular travellers.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-5">
            {whyFeatures.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5 sm:p-4 space-y-2 ${
                    idx === whyFeatures.length - 1 ? "col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[var(--border)] text-[#111111]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-semibold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Travel Guides (only after city selection) */}
      {hasSelectedPlace && (
        <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                Travel Guides
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Routes, transport, and practical tips.
              </p>
            </div>
            <Link
              href="/travel-guide"
              className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-medium text-[var(--accent)] hover:opacity-80"
            >
              <span>Read all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 sm:mt-8">
            {loading ? (
              <CardGridSkeleton count={4} />
            ) : featuredGuides.length === 0 ? (
              <EmptyState
                title="No travel guides added yet"
                description="Travel guides published from the Admin panel will appear here."
              />
            ) : (
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {featuredGuides.map((guide) => (
                  <div
                    key={guide.id}
                    className="w-[80vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                  >
                    <GuideCard guide={guide} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick CTA Banner (Plan Yatra hidden for now) */}
          {/*
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border)] bg-white p-8 shadow-xs md:flex-row md:items-center">
            ...
          </div>
          */}
        </div>
      </section>
      )}
    </div>
  );
}
