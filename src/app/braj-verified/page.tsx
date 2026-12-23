"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Search } from "lucide-react";
import { fetchLocalPlaces } from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { LocalPlace, LocalPlaceCategory } from "@/types";
import { LocalPlaceCard } from "@/components/local-guide/LocalPlaceCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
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
  const { activePlaceId } = usePlace();

  const [places, setPlaces] = useState<LocalPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | LocalPlaceCategory>("All");
  const [selectedDestination, setSelectedDestination] = useState("All");

  useEffect(() => {
    let mounted = true;
    fetchLocalPlaces()
      .then((l) => {
        if (mounted) setPlaces(l);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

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
      <div className="mt-6 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurants, prasad, dharamshalas, parking..."
              className="w-full rounded-full border border-[var(--border)] bg-white py-2.5 pl-10 pr-4 text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
            />
          </div>

          <select
            value={selectedDestination}
            onChange={(e) => setSelectedDestination(e.target.value)}
            aria-label="Filter by destination"
            className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] focus:outline-none"
          >
            {destinationOptions.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Destinations" : d}
              </option>
            ))}
          </select>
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

      <p className="mt-6 mb-4 text-xs font-medium text-[var(--muted)]">
        Showing {filtered.length} listings
      </p>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No local listings found"
          description={
            places.length === 0
              ? "Shops, restaurants, and stays added from the Admin panel will appear here."
              : "Try selecting a different category or clearing your search query."
          }
          onReset={places.length > 0 ? resetFilters : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((place) => (
            <LocalPlaceCard key={place.id} place={place} />
          ))}
        </div>
      )}
    </>
  );
}

export default function LocalGuidePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-14 lg:px-8">
      <Breadcrumbs items={[{ label: "Braj Verified" }]} />
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
          Braj Verified
        </h1>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white">
          <BadgeCheck className="h-3.5 w-3.5" />
          <span>Trusted Listings</span>
        </span>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
        Verified hotels, sattvic restaurants, parking, prasad &amp; sweet shops,
        dharamshalas, and medical stores across Braj — backed by real visitor reviews.
      </p>

      <Suspense fallback={<div className="mt-8"><CardGridSkeleton count={6} /></div>}>
        <LocalGuideContent />
      </Suspense>
    </div>
  );
}
