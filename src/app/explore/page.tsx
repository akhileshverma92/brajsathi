"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Map, LayoutGrid, Search, AlertCircle } from "lucide-react";
import { fetchDestinations, fetchTemples, getLastFirestoreError } from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { AttractionCategory, Destination, Temple } from "@/types";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { TempleCard } from "@/components/temples/TempleCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { OpenSourceTempleMap } from "@/components/shared/OpenSourceTempleMap";
import { cn } from "@/lib/utils";

const categories: ("All" | AttractionCategory)[] = [
  "All",
  "Temples",
  "Ghats",
  "Gardens",
  "Historical Places",
  "Spiritual Attractions",
];

export default function ExplorePage() {
  const { activePlaceId } = usePlace();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | AttractionCategory>("All");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchDestinations(), fetchTemples()])
      .then(([d, t]) => {
        if (!mounted) return;
        setDestinations(d);
        setTemples(t);
        setDbError(getLastFirestoreError());
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredDestinations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((d) => {
      if (!matchesPlaceId(d.place_id, activePlaceId)) return false;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === "All" ||
        d.featuredCategories?.includes(selectedCategory);
      return matchesQuery && matchesCat;
    });
  }, [destinations, activePlaceId, search, selectedCategory]);

  const featuredAttractions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return temples.filter((t) => {
      if (!matchesPlaceId(t.place_id, activePlaceId)) return false;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === "All" || t.attractionCategory === selectedCategory;
      return matchesQuery && matchesCat;
    });
  }, [temples, activePlaceId, search, selectedCategory]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Explore Braj" }]} />

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
            Explore Braj Destinations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            Browse sacred towns of Braj, filter by attraction type, or switch to
            the illustrative map overview.
          </p>
        </div>

        <div className="inline-flex self-start rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              viewMode === "grid"
                ? "bg-white text-[var(--foreground)] shadow-xs"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              viewMode === "map"
                ? "bg-white text-[var(--foreground)] shadow-xs"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            <Map className="h-3.5 w-3.5" />
            OpenStreetMap
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter destinations or attractions..."
            className="w-full rounded-full border border-[var(--border)] bg-white py-2.5 pl-10 pr-4 text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
          />
        </div>

        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedCategory === cat
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {dbError && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Firestore Read Error: {dbError}</p>
            {dbError.includes("permission") && (
              <p className="mt-1">
                Publish <code>firestore.rules</code> (<code>allow read: if true;</code>) in Firebase Console → Firestore Database → Rules so public visitors can read data.
              </p>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-8">
          <CardGridSkeleton count={6} />
        </div>
      ) : viewMode === "map" ? (
        <section className="mt-8 rounded-[24px] border border-[var(--border)] bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]">
          <div className="mb-4">
            <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
              Temple Locations Map (OpenStreetMap)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Showing only the temples currently added in the app. Tap any pin for details.
            </p>
          </div>

          <OpenSourceTempleMap temples={featuredAttractions} heightClass="h-80 sm:h-[420px]" />
        </section>
      ) : filteredDestinations.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
            Destinations ({filteredDestinations.length})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </section>
      ) : featuredAttractions.length === 0 ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
            Destinations (0)
          </h2>
          <div className="mt-4">
            <EmptyState
              title="No destinations found"
              description="Destinations added from the Admin panel will appear here."
              onReset={search || selectedCategory !== "All" ? resetFilters : undefined}
            />
          </div>
        </section>
      ) : null}

      <section className="mt-14">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
            Featured Attractions ({featuredAttractions.length})
          </h2>
          <Link
            href="/temples"
            className="text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            Open Temple Directory →
          </Link>
        </div>

        {dbError && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Firestore Read Error: {dbError}</p>
            {dbError.includes("permission") && (
              <p className="mt-1">
                Publish <code>firestore.rules</code> (<code>allow read: if true;</code>) in Firebase Console → Firestore Database → Rules so public visitors can read data.
              </p>
            )}
          </div>
        </div>
      )}

      {loading ? (
          <div className="mt-5">
            <CardGridSkeleton count={3} />
          </div>
        ) : featuredAttractions.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No attractions added yet"
              description="Temples and attractions added from the Admin panel will appear here."
              onReset={search || selectedCategory !== "All" ? resetFilters : undefined}
            />
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredAttractions.map((temple) => (
              <TempleCard key={temple.id} temple={temple} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
