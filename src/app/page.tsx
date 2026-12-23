"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  Route,
  Sparkles,
  Store,
} from "lucide-react";
import {
  fetchDestinations,
  fetchTemples,
  fetchTravelGuides,
} from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { Destination, Temple, TravelGuide } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { SafeImage } from "@/components/shared/SafeImage";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { TempleCard } from "@/components/temples/TempleCard";
import { GuideCard } from "@/components/shared/GuideCard";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";

const whyFeatures = [
  {
    icon: Compass,
    title: "Beginner-Friendly Travel Planning",
    description:
      "Clear explanations of Braj towns, distances, and how everything connects—no guesswork.",
  },
  {
    icon: Clock,
    title: "Temple Timing Info",
    description:
      "Understand morning, afternoon break, and evening darshan schedules before you step out.",
  },
  {
    icon: Store,
    title: "Curated Local Discovery",
    description:
      "Listings for sattvic dining, prasad shops, dharamshalas, parking, and medical aid.",
  },
  {
    icon: Sparkles,
    title: "Smart Yatra Itinerary",
    description:
      "Build a balanced 1 to 5-day schedule tailored to your group, budget, and transport style.",
  },
  {
    icon: Route,
    title: "Practical Travel Guidance",
    description:
      "Actionable tips on e-rickshaws, elderly care, lane etiquette, and avoiding common hassles.",
  },
];

export default function HomePage() {
  const { activePlaceId, activePlace } = usePlace();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [guides, setGuides] = useState<TravelGuide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchDestinations(), fetchTemples(), fetchTravelGuides()])
      .then(([d, t, g]) => {
        if (!mounted) return;
        setDestinations(d);
        setTemples(t);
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

  const popularTemples = cityTemples.filter((t) => t.isPopular).slice(0, 8);
  const displayTemples = popularTemples.length > 0 ? popularTemples : cityTemples.slice(0, 8);
  const featuredGuides = cityGuides.slice(0, 4);

  return (
    <div>
      <HeroSection />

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

      {/* Destination Cards */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14 sm:px-6 lg:px-8">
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

      {/* Popular Temples */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8">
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

      {/* Why Braj Saarthi */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-[var(--border)] bg-white p-6 sm:p-8 shadow-[var(--shadow-card)]">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Built for first-time visitors
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Calm, practical guidance without the clutter.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {whyFeatures.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Travel Guides */}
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
    </div>
  );
}
