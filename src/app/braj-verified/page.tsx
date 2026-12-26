"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Search } from "lucide-react";
import { useLazyGetLocalPlacesPageQuery } from "@/store/api/teerthwiseApi";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { LocalPlace, LocalPlaceCategory } from "@/types";
import { LocalPlaceCard } from "@/components/local-guide/LocalPlaceCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { LoadMorePagination } from "@/components/shared/LoadMorePagination";
import { ClaimPlaceModal } from "@/components/shared/ClaimPlaceModal";
import { cn } from "@/lib/utils";

const categories: ("All" | LocalPlaceCategory)[] = [
  "All",
  "Food & Restaurants",
  "Prasad Shops",
  "Sweet Shops",
  "Hotels & Accommodation",
  "Dharamshalas",
  "Parking",
  "Medical Stores",
  "Public Facilities",
  "Local Transport",
];

function LocalGuideContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") as LocalPlaceCategory | null;
  const { activePlaceId, activePlace } = usePlace();
  const cityLabel = activePlace?.name || "this city";

  const [fetchPage, { isFetching: isLoadingMore }] =
    useLazyGetLocalPlacesPageQuery();
  const [places, setPlaces] = useState<LocalPlace[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | LocalPlaceCategory>("All");
  const [selectedDestination, setSelectedDestination] = useState("All");
  const [visibleCount, setVisibleCount] = useState(9);

  // Initial Firestore read: fetches ONLY 9 documents (+1 sentinel) for fast load
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchPage({ pageSize: 9, cursorId: null })
      .unwrap()
      .then((res) => {
        if (!mounted) return;
        setPlaces(res.items);
        setNextCursor(res.nextCursor);
        setHasMore(res.hasMore);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [fetchPage]);

  const handleLoadMore = async () => {
    if (!hasMore || !nextCursor || isLoadingMore) return;
    try {
      const res = await fetchPage({ pageSize: 9, cursorId: nextCursor }).unwrap();
      setPlaces((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
      });
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
      setVisibleCount((c) => c + 9);
    } catch {
      // Keep existing items on transient error
    }
  };

  useEffect(() => {
    setVisibleCount(9);
  }, [activePlaceId, search, selectedCategory, selectedDestination]);

  useEffect(() => {
    if (initialCat && categories.includes(initialCat)) {
      setSelectedCategory(initialCat);
    }
  }, [initialCat]);

  const placeScopedListings = useMemo(
    () => places.filter((p) => matchesPlaceId(p.place_id, activePlaceId)),
    [places, activePlaceId]
  );

  const destinationOptions = useMemo(() => {
    const unique = Array.from(
      new Set(placeScopedListings.map((p) => p.destination).filter(Boolean))
    );
    return ["All", ...unique];
  }, [placeScopedListings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return placeScopedListings.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === "All" || p.category === selectedCategory;
      const matchesDest =
        selectedDestination === "All" || p.destination === selectedDestination;
      return matchesSearch && matchesCat && matchesDest;
    });
  }, [placeScopedListings, search, selectedCategory, selectedDestination]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedDestination("All");
  };

  return (
    <>
      {/* Compact Inline Search & Filter Toolbar */}
      <div className="mt-4 space-y-2.5 sm:mt-5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotels, food, parking..."
              className="h-10 w-full rounded-full border border-[var(--border)] bg-white pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[#111111] focus:outline-none"
            />
          </div>

          {destinationOptions.length > 1 && (
            <select
              value={selectedDestination}
              onChange={(e) => setSelectedDestination(e.target.value)}
              aria-label="Filter by area"
              className="h-10 max-w-[140px] shrink-0 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-medium text-[var(--foreground)] focus:border-[#111111] focus:outline-none sm:max-w-[180px] sm:px-4 sm:text-sm"
            >
              {destinationOptions.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "All Areas" : d}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap sm:gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer sm:h-9 sm:px-3.5",
                selectedCategory === cat
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {!loading && filtered.length > 0 && (
        <p className="mt-4 mb-3 text-xs font-medium text-[var(--muted)]">
          {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
        </p>
      )}

      <div className={filtered.length === 0 ? "mt-5" : ""}>
        {loading ? (
          <div className="mt-4">
            <CardGridSkeleton count={6} />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={
              placeScopedListings.length === 0
                ? `No verified places in ${cityLabel} yet`
                : "No matching listings"
            }
            description={
              placeScopedListings.length === 0
                ? "Trusted hotels, pure veg food, parking, and shops added for this city will appear here."
                : "Try selecting a different category or clearing your search."
            }
            onReset={
              placeScopedListings.length > 0 &&
              (search || selectedCategory !== "All" || selectedDestination !== "All")
                ? resetFilters
                : undefined
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, visibleCount).map((place) => (
                <LocalPlaceCard key={place.id} place={place} />
              ))}
            </div>
            <LoadMorePagination
              visibleCount={visibleCount}
              totalCount={
                hasMore
                  ? Math.max(filtered.length, visibleCount + 9)
                  : filtered.length
              }
              step={9}
              itemLabel="places"
              onLoadMore={handleLoadMore}
            />
          </>
        )}
      </div>
    </>
  );
}

export default function LocalGuidePage() {
  const { activePlace } = usePlace();
  const cityLabel = activePlace?.name || "City";
  const [claimOpen, setClaimOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
      <div className="hidden sm:block">
        <Breadcrumbs items={[{ label: `${cityLabel} Trusted` }]} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          {cityLabel} Trusted
        </h1>

        <button
          type="button"
          onClick={() => setClaimOpen(true)}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white px-3 text-[11px] font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer sm:h-9 sm:px-4 sm:text-xs"
        >
          + List Place
        </button>
      </div>
      <p className="mt-1 hidden text-sm text-[var(--muted)] sm:block">
        Trusted hotels, pure veg dining, parking, prasad shops &amp; dharamshalas across {cityLabel}.
      </p>

      <ClaimPlaceModal open={claimOpen} onClose={() => setClaimOpen(false)} />

      <Suspense fallback={<div className="mt-6"><CardGridSkeleton count={6} /></div>}>
        <LocalGuideContent />
      </Suspense>
    </div>
  );
}
