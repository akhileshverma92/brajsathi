"use client";

import { useState, useMemo, useEffect } from "react";
import { AlertCircle, Search } from "lucide-react";
import { fetchTemples, getLastFirestoreError } from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { Temple } from "@/types";
import { TempleCard } from "@/components/temples/TempleCard";
import { FilterSidebar } from "@/components/shared/FilterSidebar";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";

export default function TemplesDirectoryPage() {
  const { activePlaceId, activePlace } = usePlace();
  const [temples, setTemples] = useState<Temple[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [darshanFilter, setDarshanFilter] = useState("All");

  useEffect(() => {
    let mounted = true;
    fetchTemples()
      .then((t) => {
        if (!mounted) return;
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

  const placeTemples = useMemo(
    () => temples.filter((t) => matchesPlaceId(t.place_id, activePlaceId)),
    [temples, activePlaceId]
  );

  const destinationOptions = useMemo(() => {
    const unique = Array.from(
      new Set(placeTemples.map((t) => t.destination).filter(Boolean))
    );
    return ["All", ...unique];
  }, [placeTemples]);
  const typeOptions = ["All", "Temples", "Ghats", "Gardens", "Historical Places", "Spiritual Attractions"];
  const darshanOptions = ["All", "Morning Darshan", "Evening Darshan"];

  const filteredTemples = useMemo(() => {
    const q = search.trim().toLowerCase();
    return placeTemples.filter((t) => {
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      const matchesDest =
        destinationFilter === "All" || t.destination === destinationFilter;
      const matchesType =
        typeFilter === "All" || t.attractionCategory === typeFilter;
      const matchesDarshan =
        darshanFilter === "All" ||
        (darshanFilter === "Morning Darshan" && Boolean(t.morningTiming)) ||
        (darshanFilter === "Evening Darshan" && Boolean(t.eveningTiming));

      return matchesSearch && matchesDest && matchesType && matchesDarshan;
    });
  }, [placeTemples, search, destinationFilter, typeFilter, darshanFilter]);

  const resetAll = () => {
    setSearch("");
    setDestinationFilter("All");
    setTypeFilter("All");
    setDarshanFilter("All");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Temples" }]} />


      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <FilterSidebar
            onReset={resetAll}
            groups={[
              {
                id: "destination",
                label: "Destination",
                options: destinationOptions,
                selected: destinationFilter,
                onChange: setDestinationFilter,
              },
              {
                id: "type",
                label: "Temple / Site Type",
                options: typeOptions,
                selected: typeFilter,
                onChange: setTypeFilter,
              },
              {
                id: "darshan",
                label: "Darshan Window",
                options: darshanOptions,
                selected: darshanFilter,
                onChange: setDarshanFilter,
              },
            ]}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search temples by name, town, or type..."
              className="w-full rounded-full border border-[var(--border)] bg-white py-3 pl-11 pr-4 text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
            />
          </div>

          <p className="mb-4 text-xs font-medium text-[var(--muted)]">
            Showing {filteredTemples.length} of {temples.length} temples
          </p>

          {dbError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Unable to load temples from Firestore</p>
                <p className="mt-0.5">{dbError}</p>
                {dbError.includes("permission") && (
                  <p className="mt-1">
                    Publish <code>firestore.rules</code> (<code>allow read: if true;</code>) in Firebase Console → Firestore Database → Rules so visitors can view temples.
                  </p>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <CardGridSkeleton count={4} />
          ) : filteredTemples.length === 0 ? (
            <EmptyState
              title="No temples found"
              description={
                temples.length === 0
                  ? "Temples added from the Admin panel will appear here."
                  : "Try clearing your search or selecting 'All' for destination and type."
              }
              onReset={temples.length > 0 ? resetAll : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filteredTemples.map((temple) => (
                <TempleCard key={temple.id} temple={temple} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
