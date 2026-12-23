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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Travel Guide" }]} />

      <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
        Beginner Travel Guides
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
        Easy-to-follow articles covering trains, local e-rickshaws, darshan tips,
        travelling with elders, and staying safe in {activePlace.name}.
      </p>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search travel guides..."
            className="w-full rounded-full border border-[var(--border)] bg-white py-2.5 pl-10 pr-4 text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
          />
        </div>

        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:pb-0">
          {guideCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                category === cat
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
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
