"use client";

import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import { fetchTravelGuides } from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { TravelGuide } from "@/types";
import { GuideCard } from "@/components/shared/GuideCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

const guideCategories: ("All" | TravelGuide["category"])[] = [
  "All",
  "Getting Around",
  "Temple Etiquette",
  "Planning",
  "Safety & Care",
];

export default function TravelGuideIndexPage() {
  const { activePlaceId, activePlace } = usePlace();
  const [guides, setGuides] = useState<TravelGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | TravelGuide["category"]>("All");

  useEffect(() => {
    let mounted = true;
    fetchTravelGuides()
      .then((g) => {
        if (mounted) setGuides(g);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guides.filter((g) => {
      if (!matchesPlaceId(g.place_id, activePlaceId)) return false;
      const matchesSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q);
      const matchesCat = category === "All" || g.category === category;
      return matchesSearch && matchesCat;
    });
  }, [guides, activePlaceId, search, category]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-6 sm:py-8 md:pb-14 lg:px-8">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Travel Guides
          </h1>
          <p className="mt-1 hidden max-w-2xl text-sm text-[var(--muted)] sm:block">
            Routes, darshan etiquette, transport tips, and safety essentials for {activePlace.name}.
          </p>
        </div>
      </div>

      {/* Compact Inline Search & Pill Filters */}
      <div className="mt-4 space-y-2.5 sm:mt-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activePlace.name} guides...`}
            className="h-10 w-full rounded-full border border-[var(--border)] bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-[var(--muted)] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap sm:gap-2">
          {guideCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer sm:h-9 sm:px-3.5",
                category === cat
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <CardGridSkeleton count={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No travel guides found"
            description={
              guides.length === 0
                ? "Travel guides published from the Admin panel will appear here."
                : "Reset the filters to browse all travel articles."
            }
            onReset={
              guides.length > 0
                ? () => {
                    setSearch("");
                    setCategory("All");
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
