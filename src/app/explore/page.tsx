"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Map, LayoutGrid, AlertCircle } from "lucide-react";
import {
  useGetDestinationsQuery,
  useGetTemplesQuery,
} from "@/store/api/teerthwiseApi";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { AttractionCategory, Temple } from "@/types";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { TempleCard } from "@/components/temples/TempleCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { LoadMorePagination } from "@/components/shared/LoadMorePagination";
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
  const { activePlaceId, activePlace } = usePlace();
  const { data: destinations = [], isLoading: destLoading, error: destErr } =
    useGetDestinationsQuery();
  const { data: temples = [], isLoading: templesLoading, error: templesErr } =
    useGetTemplesQuery();
  const loading = destLoading || templesLoading;
  const dbError =
    (destErr && "message" in destErr ? destErr.message : null) ||
    (templesErr && "message" in templesErr ? templesErr.message : null);
  const [selectedCategory, setSelectedCategory] = useState<"All" | AttractionCategory>("All");
  const [selectedMapArea, setSelectedMapArea] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [visibleAttractions, setVisibleAttractions] = useState(9);

  useEffect(() => {
    setVisibleAttractions(9);
  }, [activePlaceId, selectedCategory]);

  const filteredDestinations = useMemo(() => {
    return destinations.filter((d) => {
      if (!matchesPlaceId(d.place_id, activePlaceId)) return false;
      const matchesCat =
        selectedCategory === "All" ||
        d.featuredCategories?.includes(selectedCategory);
      return matchesCat;
    });
  }, [destinations, activePlaceId, selectedCategory]);

  const featuredAttractions = useMemo(() => {
    return temples.filter((t) => {
      if (!matchesPlaceId(t.place_id, activePlaceId)) return false;
      const matchesCat =
        selectedCategory === "All" || t.attractionCategory === selectedCategory;
      return matchesCat;
    });
  }, [temples, activePlaceId, selectedCategory]);

  const cityTemples = useMemo(
    () => temples.filter((t) => matchesPlaceId(t.place_id, activePlaceId)),
    [temples, activePlaceId]
  );

  const mapAreaOptions = useMemo(() => {
    const unique = Array.from(
      new Set(cityTemples.map((t) => t.destination).filter(Boolean))
    ).sort();
    return ["All", ...unique];
  }, [cityTemples]);

  // Reset area filter when city changes
  useEffect(() => {
    setSelectedMapArea("All");
  }, [activePlaceId]);

  const mapTemples = useMemo(() => {
    return selectedMapArea === "All"
      ? cityTemples
      : cityTemples.filter((t) => t.destination === selectedMapArea);
  }, [cityTemples, selectedMapArea]);

  const mapTemplesByArea = useMemo(() => {
    const groups: Record<string, Temple[]> = {};
    mapTemples.forEach((t) => {
      const area = t.destination || activePlace.name;
      if (!groups[area]) groups[area] = [];
      groups[area].push(t);
    });
    return Object.entries(groups);
  }, [mapTemples, activePlace.name]);

  const resetFilters = () => {
    setSelectedCategory("All");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-6 sm:py-8 md:pb-14 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-serif text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Explore {activePlace.name}
          </h1>
          <p className="mt-1 hidden max-w-2xl text-sm text-[var(--muted)] sm:block">
            Browse sacred areas, filter by type, or switch to the interactive map view.
          </p>
        </div>

        <div className="inline-flex shrink-0 rounded-full border border-[var(--border)] bg-[#f2f2f0] p-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all cursor-pointer sm:px-4",
              viewMode === "grid"
                ? "bg-[#111111] text-white shadow-xs"
                : "text-[#525252] hover:text-[#111111]"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all cursor-pointer sm:px-4",
              viewMode === "map"
                ? "bg-[#111111] text-white shadow-xs"
                : "text-[#525252] hover:text-[#111111]"
            )}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Maps</span>
          </button>
        </div>
      </div>

      {/* Category Pill Strip */}
      <div className="mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:mt-4 sm:flex-wrap sm:gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "h-8 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer sm:h-9 sm:px-3.5",
              selectedCategory === cat
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
            )}
          >
            {cat}
          </button>
        ))}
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
        <section className="mt-6 rounded-[24px] border border-[var(--border)] bg-white p-4 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
                {activePlace.name} Temple Locations Map
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Showing {mapTemples.length} {mapTemples.length === 1 ? "temple" : "temples"} pinned location-wise. Tap any pin for details.
              </p>
            </div>
          </div>

          {/* Area / Location Pills */}
          {mapAreaOptions.length > 1 && (
            <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap">
              {mapAreaOptions.map((area) => {
                const active = selectedMapArea === area;
                const count =
                  area === "All"
                    ? cityTemples.length
                    : cityTemples.filter((t) => t.destination === area).length;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setSelectedMapArea(area)}
                    className={cn(
                      "h-8 shrink-0 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer",
                      active
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
                    )}
                  >
                    {area === "All" ? `All Areas (${count})` : `${area} (${count})`}
                  </button>
                );
              })}
            </div>
          )}

          <OpenSourceTempleMap
            key={`${activePlaceId}-${selectedMapArea}-${mapTemples.length}`}
            temples={mapTemples}
            heightClass="h-80 sm:h-[460px]"
          />

          {/* Location-Wise Temple Index Below Map */}
          {mapTemplesByArea.length > 0 && (
            <div className="pt-2 space-y-4">
              {mapTemplesByArea.map(([area, areaTemples]) => (
                <div key={area} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                      {area}
                    </h3>
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {areaTemples.length} {areaTemples.length === 1 ? "temple" : "temples"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {areaTemples.map((t) => (
                      <Link
                        key={t.id}
                        href={`/temples/${t.slug}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2.5 text-left hover:bg-[#f2f2f0] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs sm:text-sm font-semibold text-[#111111]">
                            {t.name}
                          </p>
                          <p className="truncate text-[11px] text-[var(--muted)]">
                            {t.morningTiming}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#111111]">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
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
              onReset={selectedCategory !== "All" ? resetFilters : undefined}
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
              onReset={selectedCategory !== "All" ? resetFilters : undefined}
            />
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredAttractions.slice(0, visibleAttractions).map((temple) => (
                <TempleCard key={temple.id} temple={temple} />
              ))}
            </div>
            <LoadMorePagination
              visibleCount={visibleAttractions}
              totalCount={featuredAttractions.length}
              step={9}
              itemLabel="attractions"
              onLoadMore={() => setVisibleAttractions((c) => c + 9)}
            />
          </>
        )}
      </section>
    </div>
  );
}
