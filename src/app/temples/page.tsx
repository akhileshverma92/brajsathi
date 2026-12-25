"use client";

import { useState, useMemo, useEffect } from "react";
import { AlertCircle, Search } from "lucide-react";
import { fetchTemples, getLastFirestoreError } from "@/lib/firestore-data";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { Temple, TempleFacilityFlags } from "@/types";
import { TempleCard } from "@/components/temples/TempleCard";
import { FilterSidebar } from "@/components/shared/FilterSidebar";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { SuggestTempleModal } from "@/components/shared/SuggestTempleModal";
import { cn } from "@/lib/utils";

type FacilityKey = keyof TempleFacilityFlags;

const FACILITY_CHIPS: { key: FacilityKey; label: string }[] = [
  { key: "stepFree", label: "Step-Free" },
  { key: "batteryCart", label: "Battery Cart" },
  { key: "seating", label: "Seating" },
  { key: "cloakroom", label: "Cloakroom" },
  { key: "phoneLocker", label: "Phone Locker" },
  { key: "washroom", label: "Washroom" },
];

function isPositiveText(text?: string | null): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  if (
    lower.includes("unverified") ||
    lower.includes("confirm") ||
    lower.includes("no verified") ||
    lower.includes("not available") ||
    lower.includes("limited")
  ) {
    return false;
  }
  return lower.includes("available") || lower.includes("yes") || lower.includes("locker") || lower.includes("storage");
}

function templeMatchesFacility(temple: Temple, key: FacilityKey): boolean {
  if (temple.facilityFlags && typeof temple.facilityFlags[key] === "boolean") {
    return Boolean(temple.facilityFlags[key]);
  }
  switch (key) {
    case "stepFree":
      return isPositiveText(temple.facilities?.wheelchairAccess);
    case "batteryCart":
      return Boolean(temple.facilities?.wheelchairAccess?.toLowerCase().includes("cart"));
    case "seating":
      return isPositiveText(temple.facilities?.seating);
    case "cloakroom":
      return isPositiveText(temple.facilities?.cloakroom);
    case "phoneLocker":
      return (
        isPositiveText(temple.facilities?.cloakroom) ||
        Boolean(temple.visitorPolicies?.luggageRestrictions?.toLowerCase().includes("locker")) ||
        Boolean(temple.visitorPolicies?.luggageRestrictions?.toLowerCase().includes("storage"))
      );
    case "washroom":
      return isPositiveText(temple.facilities?.toilets);
    default:
      return false;
  }
}

export default function TemplesDirectoryPage() {
  const { activePlaceId, activePlace } = usePlace();
  const [temples, setTemples] = useState<Temple[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [darshanFilter, setDarshanFilter] = useState("All");
  const [activeFacilities, setActiveFacilities] = useState<FacilityKey[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const toggleFacility = (key: FacilityKey) => {
    setActiveFacilities((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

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
      const matchesFacilities =
        activeFacilities.length === 0 ||
        activeFacilities.every((key) => templeMatchesFacility(t, key));

      return matchesSearch && matchesDest && matchesType && matchesDarshan && matchesFacilities;
    });
  }, [placeTemples, search, destinationFilter, typeFilter, darshanFilter, activeFacilities]);

  const resetAll = () => {
    setSearch("");
    setDestinationFilter("All");
    setTypeFilter("All");
    setDarshanFilter("All");
    setActiveFacilities([]);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-3 pb-28 sm:px-6 sm:py-6 md:pb-14 lg:px-8">
      {/* Senior Citizen & Facility Filter Chips */}
      <div
        role="group"
        aria-label="Senior citizen and facility filters"
        className="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap"
      >
        {FACILITY_CHIPS.map((chip) => {
          const selected = activeFacilities.includes(chip.key);
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleFacility(chip.key)}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer",
                selected
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--muted)] truncate">
          {filteredTemples.length} of {placeTemples.length} temples in {activePlace.name}
        </p>
        <button
          type="button"
          onClick={() => setSuggestOpen(true)}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white px-3 text-[11px] font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
        >
          + Suggest Temple
        </button>
      </div>

      <SuggestTempleModal
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
      />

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
        <CardGridSkeleton count={6} />
      ) : filteredTemples.length === 0 ? (
        <EmptyState
          title="No temples found"
          description={
            placeTemples.length === 0
              ? `No temples added for ${activePlace.name} yet.`
              : "Try clearing the active facility filters."
          }
          onReset={activeFacilities.length > 0 ? resetAll : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemples.map((temple) => (
            <TempleCard key={temple.id} temple={temple} />
          ))}
        </div>
      )}
    </div>
  );
}
